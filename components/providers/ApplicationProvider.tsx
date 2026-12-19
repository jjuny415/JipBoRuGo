"use client";

// Page: Layout-3~7 — ApplicationContext · 투어·일정·신청은 Firestore가 원본(실시간 구독), 기기엔 초안·고른 일정만

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { onAuthStateChanged } from "firebase/auth";
import {
  SCHEDULE_CAPACITY,
  DEFAULT_HOST_NAME,
  DEFAULT_PARTICIPANT_NAME,
  DEFAULT_PHONE,
} from "@/lib/constants";
import { bookingIdFor } from "@/lib/application-booking";
import { trackEvent } from "@/lib/analytics";
import { createEmptyDraft } from "@/lib/host-defaults";
import { useApp } from "@/components/providers/AppProvider";
import { auth } from "@/lib/firebase";
import {
  addSchedules,
  applyToSchedule,
  createTour,
  deleteSchedule,
  subscribeMyBookings,
  subscribeTours,
  updateScheduleStatus,
  updateTour,
} from "@/lib/tour-db";
import { loadLocalUserState, patchLocalUserState } from "@/lib/local-user-state";
import { registeredToGuestSchedules, schedulesOverlap } from "@/lib/host-utils";
import { pickTeamId } from "@/lib/team-colors";
import { isValidUserKey } from "@/lib/auth-user-key";
import { isTourCreator, syncExpiredTourSchedules } from "@/lib/tour-card";
import { loadApartmentCoverMap } from "@/lib/apartment-photos-store";
import { TOUR_IMAGE_PLACEHOLDER } from "@/lib/tour-image";
import { BLANK_PROFILE } from "@/types/application";
import type {
  HostGuideField,
  HostPropertySchedule,
  HostRegistrationDraft,
  RegisteredProperty,
} from "@/types/host-property";
import type { AppliedBooking } from "@/types/schedule";

type ActionResult = { success: boolean; message?: string };
type NewSlot = Omit<HostPropertySchedule, "id" | "enrolledCount" | "status">;

interface ApplicationContextValue {
  registeredProperties: RegisteredProperty[];
  registrationDraft: HostRegistrationDraft;
  /** 내가 신청한 투어 */
  appliedBookings: AppliedBooking[];
  selectedScheduleId: string | null;
  isHydrated: boolean;
  selectSchedule: (scheduleId: string, propertyId?: string) => void;
  clearSelectedSchedule: () => void;
  /** 서버 연결이 있어야 신청된다 — 정원은 서버에서 한 번 더 확인 */
  completePayment: () => Promise<ActionResult>;
  getPropertyById: (id: string) => RegisteredProperty | undefined;
  updateRegistrationDraft: (patch: Partial<HostRegistrationDraft>) => void;
  resetRegistrationDraft: (editingPropertyId?: string) => void;
  addDraftTimeSlot: (slot: NewSlot) => ActionResult;
  removeDraftTimeSlot: (index: number) => void;
  updateDraftGuideField: (field: HostGuideField, value: string) => void;
  setDraftGuideSaveDefault: (field: HostGuideField, checked: boolean) => void;
  finalizePropertyRegistration: () => ActionResult & {
    propertyId?: string;
    property?: RegisteredProperty;
  };
  confirmHostSchedule: (propertyId: string, scheduleId: string) => void;
  completeHostSchedule: (propertyId: string, scheduleId: string) => void;
  /** 내가 연 투어에 들어온 신청 */
  getBookingsForSchedule: (scheduleId: string) => AppliedBooking[];
  addSchedulesToProperty: (propertyId: string, slots: NewSlot[]) => ActionResult;
  deleteTourSchedule: (propertyId: string, scheduleId: string) => ActionResult;
  isTourCreator: (propertyId: string) => boolean;
  updatePropertyTourComponents: (
    propertyId: string,
    tourComponents: string[],
  ) => void;
  isBookingTourCompleted: (bookingId: string) => boolean;
}

const ApplicationContext = createContext<ApplicationContextValue | null>(null);

const OFFLINE_MESSAGE = "인터넷에 연결된 뒤 다시 신청해 주세요.";

function warnWrite(label: string) {
  return (error: unknown) => console.warn(`${label} 저장 실패:`, error);
}

function newSchedules(slots: NewSlot[]): HostPropertySchedule[] {
  const stamp = Date.now();
  return slots.map((slot, index) => ({
    ...slot,
    id: `schedule-${stamp}-${index}`,
    enrolledCount: 0,
    capacity: SCHEDULE_CAPACITY,
    status: "pending",
  }));
}

export function ApplicationProvider({ children }: { children: React.ReactNode }) {
  const {
    userKey,
    authUser,
    userInfo,
    hostGuideTemplates,
    saveHostGuideTemplates,
    isHydrated: appHydrated,
  } = useApp();

  const [firebaseUid, setFirebaseUid] = useState<string | null | undefined>(
    undefined,
  );
  const [tours, setTours] = useState<RegisteredProperty[]>([]);
  const [toursReady, setToursReady] = useState(false);
  /** 방금 만든 투어 — 구독에 도착하기 전까지 화면에 먼저 보여준다 */
  const [pendingTours, setPendingTours] = useState<RegisteredProperty[]>([]);
  const [bookings, setBookings] = useState<AppliedBooking[]>([]);
  const [bookingsReadyFor, setBookingsReadyFor] = useState<string | null>(null);
  const [registrationDraft, setRegistrationDraft] =
    useState<HostRegistrationDraft>(createEmptyDraft());
  const [selectedScheduleId, setSelectedScheduleId] = useState<string | null>(
    null,
  );

  useEffect(
    () => onAuthStateChanged(auth, (user) => setFirebaseUid(user?.uid ?? null)),
    [],
  );

  useEffect(() => {
    if (firebaseUid === undefined) return;
    if (!firebaseUid) {
      setTours([]);
      setToursReady(true);
      return;
    }
    setToursReady(false);
    return subscribeTours(
      (next) => {
        setTours(next);
        setToursReady(true);
      },
      (error) => {
        console.warn("투어 불러오기 실패:", error);
        setToursReady(true);
      },
    );
  }, [firebaseUid]);

  useEffect(() => {
    if (firebaseUid === undefined) return;
    setBookings([]);
    if (!userKey || firebaseUid !== userKey) {
      setBookingsReadyFor(userKey ?? "");
      return;
    }
    return subscribeMyBookings(
      userKey,
      (next) => {
        setBookings(next);
        setBookingsReadyFor(userKey);
      },
      (error) => {
        console.warn("신청 불러오기 실패:", error);
        setBookingsReadyFor(userKey);
      },
    );
  }, [firebaseUid, userKey]);

  useEffect(() => {
    if (!appHydrated) return;
    if (!userKey) {
      setRegistrationDraft(createEmptyDraft());
      setSelectedScheduleId(null);
      return;
    }
    const local = loadLocalUserState(userKey);
    setRegistrationDraft(local.hostRegistrationDraft ?? createEmptyDraft());
    setSelectedScheduleId(local.selectedScheduleId);
  }, [userKey, appHydrated]);

  /** 지난 날짜 일정은 화면에서만 완료로 보여준다 (DB는 동네 선배가 바꿀 때만 쓴다) */
  const propertiesView = useMemo(() => {
    const arrived = new Set(tours.map((t) => t.id));
    return syncExpiredTourSchedules([
      ...tours,
      ...pendingTours.filter((t) => !arrived.has(t.id)),
    ]);
  }, [tours, pendingTours]);

  const appliedBookings = useMemo(
    () => (userKey ? bookings.filter((b) => b.applicantId === userKey) : []),
    [bookings, userKey],
  );

  const persistDraft = useCallback(
    (draft: HostRegistrationDraft | null) => {
      if (userKey) patchLocalUserState(userKey, { hostRegistrationDraft: draft });
    },
    [userKey],
  );

  const updateRegistrationDraft = useCallback(
    (patch: Partial<HostRegistrationDraft>) => {
      setRegistrationDraft((prev) => {
        const next = { ...prev, ...patch };
        persistDraft(next);
        return next;
      });
    },
    [persistDraft],
  );

  const resetRegistrationDraft = useCallback(
    (editingPropertyId?: string) => {
      const draft: HostRegistrationDraft = {
        ...createEmptyDraft(),
        // 미팅 장소는 예시로 채우지 않고 빈 입력란으로 시작
        guideDetail: { ...hostGuideTemplates, meetingPlace: "" },
        editingPropertyId,
      };
      setRegistrationDraft(draft);
      persistDraft(draft);
    },
    [persistDraft, hostGuideTemplates],
  );

  const clearDraft = useCallback(() => {
    setRegistrationDraft(createEmptyDraft());
    persistDraft(null);
  }, [persistDraft]);

  const selectSchedule = useCallback(
    (scheduleId: string) => {
      setSelectedScheduleId(scheduleId);
      if (userKey) patchLocalUserState(userKey, { selectedScheduleId: scheduleId });
    },
    [userKey],
  );

  const clearSelectedSchedule = useCallback(() => {
    setSelectedScheduleId(null);
    if (userKey) patchLocalUserState(userKey, { selectedScheduleId: null });
  }, [userKey]);

  const getPropertyById = useCallback(
    (id: string) => propertiesView.find((p) => p.id === id),
    [propertiesView],
  );

  const addDraftTimeSlot = useCallback(
    (slot: NewSlot): ActionResult => {
      const overlap = registrationDraft.pendingSchedules.some((existing) =>
        schedulesOverlap(existing, slot),
      );
      if (overlap) {
        return { success: false, message: "시간이 겹쳐요. 다른 시간으로 골라 주세요!" };
      }
      updateRegistrationDraft({
        pendingSchedules: [...registrationDraft.pendingSchedules, slot],
      });
      return { success: true };
    },
    [registrationDraft.pendingSchedules, updateRegistrationDraft],
  );

  const removeDraftTimeSlot = useCallback(
    (index: number) => {
      updateRegistrationDraft({
        pendingSchedules: registrationDraft.pendingSchedules.filter(
          (_, i) => i !== index,
        ),
      });
    },
    [registrationDraft.pendingSchedules, updateRegistrationDraft],
  );

  const updateDraftGuideField = useCallback(
    (field: HostGuideField, value: string) => {
      updateRegistrationDraft({
        guideDetail: { ...registrationDraft.guideDetail, [field]: value },
      });
    },
    [registrationDraft.guideDetail, updateRegistrationDraft],
  );

  const setDraftGuideSaveDefault = useCallback(
    (field: HostGuideField, checked: boolean) => {
      updateRegistrationDraft({
        saveGuideDefaults: {
          ...registrationDraft.saveGuideDefaults,
          [field]: checked,
        },
      });
    },
    [registrationDraft.saveGuideDefaults, updateRegistrationDraft],
  );

  const finalizePropertyRegistration = useCallback(() => {
    const draft = registrationDraft;
    if (!draft.name) {
      return { success: false, message: "아파트 단지를 검색해 주세요." };
    }
    if (draft.tourComponents.length === 0) {
      return { success: false, message: "투어 플랜을 1개 이상 골라 주세요." };
    }
    if (!userKey || !isValidUserKey(userKey)) {
      return { success: false, message: "로그인 후 투어를 만들어 주세요." };
    }

    const editingId = draft.editingPropertyId;
    const editingProperty = editingId
      ? propertiesView.find((p) => p.id === editingId)
      : undefined;
    if (
      draft.pendingSchedules.length === 0 &&
      (editingProperty?.schedules.length ?? 0) === 0
    ) {
      return { success: false, message: "투어 시간을 1개 이상 추가해 주세요." };
    }

    const nextTemplates = { ...hostGuideTemplates };
    let templatesChanged = false;
    (Object.keys(draft.saveGuideDefaults) as HostGuideField[]).forEach((field) => {
      if (draft.saveGuideDefaults[field]) {
        nextTemplates[field] = draft.guideDetail[field];
        templatesChanged = true;
      }
    });
    if (templatesChanged) saveHostGuideTemplates(nextTemplates);

    const schedules = newSchedules(draft.pendingSchedules);

    if (editingProperty) {
      if (!isTourCreator(editingProperty, authUser)) {
        return { success: false, message: "내가 연 투어만 고칠 수 있어요." };
      }
      const fields = {
        tourUnit: draft.tourUnit,
        isTourUnitPrivate: draft.isTourUnitPrivate,
        tourComponents: [...draft.tourComponents],
        oneLineIntro: draft.oneLineIntro,
        tourDescription: draft.tourDescription ?? "",
        guideDetail: { ...draft.guideDetail },
      };
      void updateTour(editingProperty.id, fields).catch(warnWrite("투어"));
      if (schedules.length > 0) {
        void addSchedules(editingProperty.id, editingProperty.creatorId, schedules).catch(
          warnWrite("투어 일정"),
        );
      }
      clearDraft();
      return {
        success: true,
        propertyId: editingProperty.id,
        property: {
          ...editingProperty,
          ...fields,
          schedules: [...editingProperty.schedules, ...schedules],
        },
      };
    }

    const adminCover = draft.kaptCode
      ? loadApartmentCoverMap()[draft.kaptCode]
      : undefined;
    const property: RegisteredProperty = {
      id: `property-${Date.now()}`,
      creatorId: userKey,
      creatorName: authUser?.name?.trim() || DEFAULT_HOST_NAME,
      name: draft.name,
      address: draft.address,
      district: draft.district,
      totalHouseholds: draft.totalHouseholds,
      constructionYearMonth: draft.constructionYearMonth,
      buildingAgeYears: draft.buildingAgeYears,
      floorAreaRatio: draft.floorAreaRatio,
      buildingCoverageRatio: draft.buildingCoverageRatio,
      tourUnit: draft.tourUnit,
      isTourUnitPrivate: draft.isTourUnitPrivate,
      tourComponents: [...draft.tourComponents],
      tourMateLabel: draft.tourMateLabel,
      oneLineIntro: draft.oneLineIntro,
      tourDescription: draft.tourDescription ?? "",
      kaptCode: draft.kaptCode,
      subwayStation: draft.subwayStation,
      useApprovalDate: draft.useApprovalDate,
      imageUrl: adminCover || draft.imageUrl || TOUR_IMAGE_PLACEHOLDER,
      photoUrl: draft.photoUrl,
      guideDetail: { ...draft.guideDetail },
      schedules,
      createdAt: new Date().toISOString(),
    };

    const arrived = new Set(tours.map((t) => t.id));
    setPendingTours((prev) => [...prev.filter((t) => !arrived.has(t.id)), property]);
    void createTour(property).catch((error) => {
      warnWrite("투어")(error);
      setPendingTours((prev) => prev.filter((t) => t.id !== property.id));
    });
    clearDraft();
    return { success: true, propertyId: property.id, property };
  }, [
    registrationDraft,
    userKey,
    authUser,
    tours,
    propertiesView,
    hostGuideTemplates,
    saveHostGuideTemplates,
    clearDraft,
  ]);

  const findOwnSchedule = useCallback(
    (propertyId: string, scheduleId: string) => {
      const property = propertiesView.find((p) => p.id === propertyId);
      if (!property || !isTourCreator(property, authUser)) return null;
      const schedule = property.schedules.find((s) => s.id === scheduleId);
      return schedule ? { property, schedule } : null;
    },
    [propertiesView, authUser],
  );

  const confirmHostSchedule = useCallback(
    (propertyId: string, scheduleId: string) => {
      if (!findOwnSchedule(propertyId, scheduleId)) return;
      void updateScheduleStatus(scheduleId, { status: "confirmed" }).catch(
        warnWrite("투어 확정"),
      );
    },
    [findOwnSchedule],
  );

  const completeHostSchedule = useCallback(
    (propertyId: string, scheduleId: string) => {
      if (!findOwnSchedule(propertyId, scheduleId)) return;
      void updateScheduleStatus(scheduleId, {
        status: "completed",
        completedAt: new Date().toISOString(),
      }).catch(warnWrite("투어 완료"));
    },
    [findOwnSchedule],
  );

  const getBookingsForSchedule = useCallback(
    (scheduleId: string) => bookings.filter((b) => b.scheduleId === scheduleId),
    [bookings],
  );

  const isBookingTourCompleted = useCallback(
    (bookingId: string) => {
      const booking = appliedBookings.find((b) => b.id === bookingId);
      if (!booking) return false;
      const schedule = propertiesView
        .find((p) => p.id === booking.propertyId)
        ?.schedules.find((s) => s.id === booking.scheduleId);
      return schedule?.status === "completed";
    },
    [appliedBookings, propertiesView],
  );

  const updatePropertyTourComponents = useCallback(
    (propertyId: string, tourComponents: string[]) => {
      const property = propertiesView.find((p) => p.id === propertyId);
      if (!property || !isTourCreator(property, authUser)) return;
      void updateTour(propertyId, { tourComponents: [...tourComponents] }).catch(
        warnWrite("투어 플랜"),
      );
    },
    [propertiesView, authUser],
  );

  const deleteTourSchedule = useCallback(
    (propertyId: string, scheduleId: string): ActionResult => {
      const property = propertiesView.find((p) => p.id === propertyId);
      const schedule = property?.schedules.find((s) => s.id === scheduleId);
      if (!property || !schedule) {
        return { success: false, message: "이미 사라진 투어예요." };
      }
      if (!isTourCreator(property, authUser)) {
        return { success: false, message: "내가 연 투어만 지울 수 있어요." };
      }
      // 신청이 들어온 일정만 막음 — 예전에 만든·지난 일정도 투어 만들기에서 지울 수 있게
      if (schedule.enrolledCount > 0) {
        return {
          success: false,
          message: "신청이 들어온 시간은 지울 수 없어요.",
        };
      }
      const isLast = property.schedules.length === 1;
      void deleteSchedule(scheduleId, isLast ? propertyId : undefined).catch(
        warnWrite("투어 삭제"),
      );
      return { success: true };
    },
    [propertiesView, authUser],
  );

  const checkIsTourCreator = useCallback(
    (propertyId: string) => {
      const property = propertiesView.find((p) => p.id === propertyId);
      return property ? isTourCreator(property, authUser) : false;
    },
    [propertiesView, authUser],
  );

  const addSchedulesToProperty = useCallback(
    (propertyId: string, slots: NewSlot[]): ActionResult => {
      const property = propertiesView.find((p) => p.id === propertyId);
      if (!property) {
        return { success: false, message: "투어를 찾지 못했어요." };
      }
      if (!isTourCreator(property, authUser)) {
        return { success: false, message: "내가 연 투어만 고칠 수 있어요." };
      }
      const overlap = slots.some((slot) =>
        property.schedules.some((existing) => schedulesOverlap(existing, slot)),
      );
      if (overlap) {
        return { success: false, message: "시간이 겹쳐요. 다른 시간으로 골라 주세요!" };
      }
      void addSchedules(propertyId, property.creatorId, newSchedules(slots)).catch(
        warnWrite("투어 일정"),
      );
      return { success: true };
    },
    [propertiesView, authUser],
  );

  const completePayment = useCallback(async (): Promise<ActionResult> => {
    if (!selectedScheduleId) {
      return { success: false, message: "먼저 함께할 투어 시간을 골라 주세요." };
    }
    if (!userKey) {
      return { success: false, message: "로그인 후 신청할 수 있어요." };
    }
    const schedule = registeredToGuestSchedules(propertiesView).find(
      (s) => s.id === selectedScheduleId,
    );
    const property = schedule
      ? propertiesView.find((p) => p.id === schedule.apartmentId)
      : undefined;
    if (!schedule || !property) {
      return { success: false, message: "이 투어는 지금 찾을 수 없어요." };
    }
    if (schedule.enrolledCount >= schedule.capacity) {
      return { success: false, message: "아쉽게도 자리가 다 찼어요." };
    }
    if (appliedBookings.some((b) => b.scheduleId === schedule.id)) {
      return { success: false, message: "이미 신청한 투어예요." };
    }
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      return { success: false, message: OFFLINE_MESSAGE };
    }

    const participantPhone = userInfo?.phone?.trim();
    const booking: AppliedBooking = {
      version: 1,
      id: bookingIdFor(schedule.id, userKey),
      applicantId: userKey,
      hostId: property.creatorId,
      scheduleId: schedule.id,
      propertyId: property.id,
      apartmentName: property.name,
      dateLabel: schedule.dateLabel,
      timeRange: schedule.timeRange,
      tourMateLabel: schedule.tourMateLabel,
      participantName:
        userInfo?.name?.trim() || authUser?.name?.trim() || DEFAULT_PARTICIPANT_NAME,
      participantPhone:
        participantPhone && participantPhone !== DEFAULT_PHONE ? participantPhone : "-",
      participantProfile: { ...BLANK_PROFILE },
      status: "applied",
      appliedAt: new Date().toISOString(),
      teamId: pickTeamId(userKey),
      listingType: schedule.listingType,
      listingPrice: schedule.listingPrice,
      agencyLabel: schedule.agencyLabel,
      unitSummary: schedule.unitSummary,
      listingNote: schedule.listingNote,
    };

    let result;
    try {
      result = await applyToSchedule(booking);
    } catch (error) {
      console.warn("신청 실패:", error);
      return { success: false, message: OFFLINE_MESSAGE };
    }

    switch (result) {
      case "ok":
        trackEvent(
          "apply_complete",
          { propertyId: property.id, propertyName: property.name, scheduleId: schedule.id },
          "guest",
        );
        clearSelectedSchedule();
        return { success: true };
      case "already":
        clearSelectedSchedule();
        return { success: false, message: "이미 신청한 투어예요." };
      case "full":
        return { success: false, message: "아쉽게도 방금 자리가 다 찼어요." };
      case "closed":
        return { success: false, message: "이 투어는 이제 신청을 받지 않아요." };
      default:
        return { success: false, message: "이 투어는 지금 찾을 수 없어요." };
    }
  }, [
    selectedScheduleId,
    userKey,
    userInfo,
    authUser,
    propertiesView,
    appliedBookings,
    clearSelectedSchedule,
  ]);

  const isHydrated =
    appHydrated && toursReady && bookingsReadyFor === (userKey ?? "");

  const value = useMemo(
    () => ({
      registeredProperties: propertiesView,
      registrationDraft,
      appliedBookings,
      selectedScheduleId,
      isHydrated,
      selectSchedule,
      clearSelectedSchedule,
      completePayment,
      getPropertyById,
      updateRegistrationDraft,
      resetRegistrationDraft,
      addDraftTimeSlot,
      removeDraftTimeSlot,
      updateDraftGuideField,
      setDraftGuideSaveDefault,
      finalizePropertyRegistration,
      confirmHostSchedule,
      completeHostSchedule,
      getBookingsForSchedule,
      addSchedulesToProperty,
      deleteTourSchedule,
      isTourCreator: checkIsTourCreator,
      updatePropertyTourComponents,
      isBookingTourCompleted,
    }),
    [
      propertiesView,
      registrationDraft,
      appliedBookings,
      selectedScheduleId,
      isHydrated,
      selectSchedule,
      clearSelectedSchedule,
      completePayment,
      getPropertyById,
      updateRegistrationDraft,
      resetRegistrationDraft,
      addDraftTimeSlot,
      removeDraftTimeSlot,
      updateDraftGuideField,
      setDraftGuideSaveDefault,
      finalizePropertyRegistration,
      confirmHostSchedule,
      completeHostSchedule,
      getBookingsForSchedule,
      addSchedulesToProperty,
      deleteTourSchedule,
      checkIsTourCreator,
      updatePropertyTourComponents,
      isBookingTourCompleted,
    ],
  );

  return (
    <ApplicationContext.Provider value={value}>
      {children}
    </ApplicationContext.Provider>
  );
}

export function useApplication() {
  const ctx = useContext(ApplicationContext);
  if (!ctx) {
    throw new Error("useApplication must be used within ApplicationProvider");
  }
  return ctx;
}
