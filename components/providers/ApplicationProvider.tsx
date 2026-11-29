"use client";

// Page: Layout-5~7 — ApplicationContext (참여자·호스트 전역 상태)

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
import { createApplicationId } from "@/lib/application-booking";
import { trackEvent } from "@/lib/analytics";
import { createEmptyDraft } from "@/lib/host-defaults";
import { useApp } from "@/components/providers/AppProvider";
import { auth } from "@/lib/firebase";
import {
  loadUserStore,
  patchUserStore,
  USER_STORE_SYNCED_EVENT,
} from "@/lib/user-store";
import type { UserScopedData } from "@/types/user-store";
import {
  registeredToGuestSchedules,
  schedulesOverlap,
  getCompletedHostSchedules,
} from "@/lib/host-utils";
import { pickTeamId } from "@/lib/team-colors";
import {
  canonicalizeCreatorId,
  isValidUserKey,
  normalizePropertiesCreatorIds,
} from "@/lib/auth-user-key";
import {
  canDeleteTourCard,
  withBookingCounts,
  isTourCreator,
  syncExpiredTourSchedules,
} from "@/lib/tour-card";
import {
  loadBookingsStore,
  refreshBookingsFromCloud,
  saveBookingsStore,
  BOOKINGS_SYNCED_EVENT,
} from "@/lib/bookings-store";
import {
  loadRegisteredPropertiesStore,
  refreshRegisteredPropertiesFromCloud,
  REGISTERED_PROPERTIES_SYNCED_EVENT,
  saveRegisteredPropertiesStore,
} from "@/lib/registered-properties-store";
import { loadApartmentCoverMap } from "@/lib/apartment-photos-store";
import { TOUR_IMAGE_PLACEHOLDER } from "@/lib/tour-image";
import {
  BLANK_PROFILE,
  type ParticipantProfile,
  type ProfileField,
} from "@/types/application";
import type {
  HostGuideField,
  HostPropertySchedule,
  HostRegistrationDraft,
  RegisteredProperty,
} from "@/types/host-property";
import type { AppliedBooking, TourSchedule, CompletedHostSchedule } from "@/types/schedule";

interface ApplicationContextValue {
  profile: ParticipantProfile;
  registeredProperties: RegisteredProperty[];
  registrationDraft: HostRegistrationDraft;
  appliedBookings: AppliedBooking[];
  selectedScheduleId: string | null;
  selectedPropertyId: string | null;
  activePropertyId: string | null;
  isHydrated: boolean;
  householdSurveyCompleted: boolean;
  applicationSurveyCompleted: boolean;
  guestSchedules: TourSchedule[];
  /** 현재 사용자가 메인에서 숨긴 단지 ID */
  guestHiddenPropertyIds: string[];
  setProfileField: (field: ProfileField, value: string) => void;
  selectSchedule: (scheduleId: string, propertyId?: string) => void;
  clearSelectedSchedule: () => void;
  isSurveyComplete: boolean;
  completePayment: () => { success: boolean; message?: string };
  getScheduleById: (id: string) => TourSchedule | undefined;
  getPropertyById: (id: string) => RegisteredProperty | undefined;
  availableScheduleCount: number;
  updateRegistrationDraft: (patch: Partial<HostRegistrationDraft>) => void;
  resetRegistrationDraft: (editingPropertyId?: string) => void;
  addDraftTimeSlot: (
    slot: Omit<HostPropertySchedule, "id" | "enrolledCount" | "status">,
  ) => { success: boolean; message?: string };
  removeDraftTimeSlot: (index: number) => void;
  updateDraftGuideField: (field: HostGuideField, value: string) => void;
  setDraftGuideSaveDefault: (field: HostGuideField, checked: boolean) => void;
  finalizePropertyRegistration: () => {
    success: boolean;
    message?: string;
    propertyId?: string;
    property?: RegisteredProperty;
  };
  confirmHostSchedule: (propertyId: string, scheduleId: string) => void;
  completeHostSchedule: (propertyId: string, scheduleId: string) => void;
  getBookingsForSchedule: (scheduleId: string) => AppliedBooking[];
  getCompletedSchedules: () => CompletedHostSchedule[];
  addSchedulesToProperty: (
    propertyId: string,
    slots: Omit<HostPropertySchedule, "id" | "enrolledCount" | "status">[],
  ) => { success: boolean; message?: string };
  deleteTourSchedule: (
    propertyId: string,
    scheduleId: string,
  ) => { success: boolean; message?: string };
  isTourCreator: (propertyId: string) => boolean;
  updatePropertyTourComponents: (
    propertyId: string,
    tourComponents: string[],
  ) => void;
  setActivePropertyId: (propertyId: string | null) => void;
  isBookingTourCompleted: (bookingId: string) => boolean;
  hideGuestProperty: (
    propertyId: string,
  ) => { success: boolean; message?: string };
  syncGuestHiddenProperties: (guestUserKey: string | null) => void;
}

const ApplicationContext = createContext<ApplicationContextValue | null>(null);

function isBlank(value: string) {
  return !value || value === "-";
}

function syncGuestSchedulesFromProperties(
  properties: RegisteredProperty[],
  propertyId?: string | null,
): TourSchedule[] {
  return registeredToGuestSchedules(
    properties,
    propertyId ?? undefined,
  );
}

export function ApplicationProvider({ children }: { children: React.ReactNode }) {
  const { userKey, authUser, userInfo, isHydrated: appHydrated } = useApp();
  const [profile, setProfile] = useState<ParticipantProfile>(BLANK_PROFILE);
  const [registeredProperties, setRegisteredProperties] = useState<
    RegisteredProperty[]
  >([]);
  const [registrationDraft, setRegistrationDraft] =
    useState<HostRegistrationDraft>(createEmptyDraft());
  const [allBookings, setAllBookings] = useState<AppliedBooking[]>([]);
  const [selectedScheduleId, setSelectedScheduleId] = useState<string | null>(
    null,
  );
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(
    null,
  );
  const [activePropertyId, setActivePropertyIdState] = useState<string | null>(
    null,
  );
  const [householdSurveyCompleted, setHouseholdSurveyCompleted] = useState(false);
  const [applicationSurveyCompleted, setApplicationSurveyCompleted] =
    useState(false);
  const [guestHiddenPropertyIds, setGuestHiddenPropertyIds] = useState<string[]>(
    [],
  );
  const [isHydrated, setIsHydrated] = useState(false);

  const appliedBookings = useMemo(
    () =>
      userKey
        ? allBookings.filter((booking) => booking.applicantId === userKey)
        : [],
    [allBookings, userKey],
  );

  const persistUserPatch = useCallback(
    (patch: Partial<UserScopedData>) => {
      if (!userKey) return;
      patchUserStore(userKey, patch);
    },
    [userKey],
  );

  const hydrateFromUserStore = useCallback((key: string) => {
    const store = loadUserStore(key);
    setProfile(store.profile);
    setRegistrationDraft(
      store.hostRegistrationDraft ?? {
        ...createEmptyDraft(),
        guideDetail: store.hostGuideTemplates,
      },
    );
    setSelectedScheduleId(store.selectedScheduleId);
    setActivePropertyIdState(store.activePropertyId);
    setHouseholdSurveyCompleted(store.householdSurveyCompleted);
    setApplicationSurveyCompleted(store.applicationSurveyCompleted);
    setGuestHiddenPropertyIds(store.guestHiddenPropertyIds);
  }, []);

  useEffect(() => {
    const loaded = loadRegisteredPropertiesStore();
    const properties = syncExpiredTourSchedules(loaded);
    setRegisteredProperties(properties);
    if (properties !== loaded) {
      saveRegisteredPropertiesStore(properties, { skipCloud: true });
    }
    setAllBookings(loadBookingsStore());
    setIsHydrated(true);

    const pullCloudTourData = () => {
      void refreshRegisteredPropertiesFromCloud().then((merged) => {
        const synced = syncExpiredTourSchedules(merged);
        setRegisteredProperties(synced);
        if (synced !== merged) {
          saveRegisteredPropertiesStore(synced);
        }
      });
      void refreshBookingsFromCloud().then(setAllBookings);
    };

    // 앱 시작 직후엔 Firebase 세션이 아직 없을 수 있음 → 로그인/세션 복구 후 다시 동기화
    pullCloudTourData();
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) pullCloudTourData();
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const onPropertiesSynced = () => {
      const loaded = syncExpiredTourSchedules(loadRegisteredPropertiesStore());
      const { properties, changed } = normalizePropertiesCreatorIds(
        loaded,
        userKey,
      );
      setRegisteredProperties(properties);
      if (changed) {
        saveRegisteredPropertiesStore(properties, { skipCloud: true });
      }
    };
    const onBookingsSynced = () => setAllBookings(loadBookingsStore());

    window.addEventListener(REGISTERED_PROPERTIES_SYNCED_EVENT, onPropertiesSynced);
    window.addEventListener(BOOKINGS_SYNCED_EVENT, onBookingsSynced);
    return () => {
      window.removeEventListener(REGISTERED_PROPERTIES_SYNCED_EVENT, onPropertiesSynced);
      window.removeEventListener(BOOKINGS_SYNCED_EVENT, onBookingsSynced);
    };
  }, [userKey]);

  useEffect(() => {
    if (!appHydrated) return;
    if (!userKey) {
      setProfile(BLANK_PROFILE);
      setRegistrationDraft(createEmptyDraft());
      setSelectedScheduleId(null);
      setSelectedPropertyId(null);
      setActivePropertyIdState(null);
      setHouseholdSurveyCompleted(false);
      setApplicationSurveyCompleted(false);
      setGuestHiddenPropertyIds([]);
      return;
    }
    hydrateFromUserStore(userKey);
  }, [userKey, appHydrated, hydrateFromUserStore]);

  /** 레거시 uid-only creatorId → `provider:uid` 승격 (내가 연 투어 누락 방지) */
  useEffect(() => {
    if (!isHydrated || !userKey) return;
    setRegisteredProperties((prev) => {
      const { properties, changed } = normalizePropertiesCreatorIds(
        prev,
        userKey,
      );
      if (!changed) return prev;
      saveRegisteredPropertiesStore(properties, { skipCloud: true });
      return properties;
    });
  }, [isHydrated, userKey]);

  useEffect(() => {
    if (!userKey) return;

    const onSynced = (event: Event) => {
      const detail = (event as CustomEvent<{ userKey: string }>).detail;
      if (detail?.userKey === userKey) {
        hydrateFromUserStore(userKey);
      }
    };

    window.addEventListener(USER_STORE_SYNCED_EVENT, onSynced);
    return () => window.removeEventListener(USER_STORE_SYNCED_EVENT, onSynced);
  }, [userKey, hydrateFromUserStore]);

  const persistProperties = useCallback(
    (properties: RegisteredProperty[]) => {
      const { properties: normalized } = normalizePropertiesCreatorIds(
        properties,
        userKey,
      );
      setRegisteredProperties(normalized);
      saveRegisteredPropertiesStore(normalized);
    },
    [userKey],
  );

  const updateRegistrationDraft = useCallback(
    (patch: Partial<HostRegistrationDraft>) => {
      setRegistrationDraft((prev) => {
        const next = { ...prev, ...patch };
        persistUserPatch({ hostRegistrationDraft: next });
        return next;
      });
    },
    [persistUserPatch],
  );

  const resetRegistrationDraft = useCallback(
    (editingPropertyId?: string) => {
      const templates = userKey
        ? loadUserStore(userKey).hostGuideTemplates
        : createEmptyDraft().guideDetail;
      const draft: HostRegistrationDraft = {
        ...createEmptyDraft(),
        guideDetail: { ...templates },
        editingPropertyId,
      };
      setRegistrationDraft(draft);
      persistUserPatch({ hostRegistrationDraft: draft });
    },
    [persistUserPatch, userKey],
  );

  const setProfileField = useCallback(
    (field: ProfileField, value: string) => {
      setProfile((prev) => {
        const next = { ...prev, [field]: value };
        persistUserPatch({ profile: next });
        return next;
      });
    },
    [persistUserPatch],
  );

  const selectSchedule = useCallback(
    (scheduleId: string, propertyId?: string) => {
      setSelectedScheduleId(scheduleId);
      persistUserPatch({ selectedScheduleId: scheduleId });
      if (propertyId) {
        setSelectedPropertyId(propertyId);
      }
    },
    [persistUserPatch],
  );

  const clearSelectedSchedule = useCallback(() => {
    setSelectedScheduleId(null);
    setSelectedPropertyId(null);
    persistUserPatch({ selectedScheduleId: null });
  }, [persistUserPatch]);

  const setActivePropertyId = useCallback(
    (propertyId: string | null) => {
      setActivePropertyIdState(propertyId);
      persistUserPatch({ activePropertyId: propertyId });
    },
    [persistUserPatch],
  );

  const propertiesView = useMemo(
    () =>
      withBookingCounts(
        registeredProperties.filter((p) => !p.deletedAt),
        allBookings,
      ),
    [registeredProperties, allBookings],
  );

  const guestSchedules = useMemo(
    () => syncGuestSchedulesFromProperties(propertiesView),
    [propertiesView],
  );

  const isSurveyComplete = useMemo(
    () =>
      !isBlank(profile.purpose) &&
      !isBlank(profile.housingType) &&
      !isBlank(profile.ageGroup) &&
      !isBlank(profile.incomeLevel),
    [profile],
  );

  const getScheduleById = useCallback(
    (id: string) => guestSchedules.find((s) => s.id === id),
    [guestSchedules],
  );

  const getPropertyById = useCallback(
    (id: string) => propertiesView.find((p) => p.id === id),
    [propertiesView],
  );

  const availableScheduleCount = useMemo(
    () =>
      guestSchedules.filter((s) => s.enrolledCount < s.capacity).length,
    [guestSchedules],
  );

  const addDraftTimeSlot = useCallback(
    (
      slot: Omit<HostPropertySchedule, "id" | "enrolledCount" | "status">,
    ): { success: boolean; message?: string } => {
      const overlap = registrationDraft.pendingSchedules.some((existing) =>
        schedulesOverlap(existing, slot),
      );
      if (overlap) {
        return {
          success: false,
          message: "시간이 중복됩니다. 수정해주세요!",
        };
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
        guideDetail: {
          ...registrationDraft.guideDetail,
          [field]: value,
        },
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

  const finalizePropertyRegistration = useCallback((): {
    success: boolean;
    message?: string;
    propertyId?: string;
    property?: RegisteredProperty;
  } => {
    if (!registrationDraft.name) {
      return { success: false, message: "아파트 단지를 검색해 주세요." };
    }
    if (registrationDraft.tourComponents.length === 0) {
      return { success: false, message: "투어 플랜을 1개 이상 선택해 주세요." };
    }
    if (!userKey || !isValidUserKey(userKey)) {
      return { success: false, message: "로그인 후 투어를 만들어 주세요." };
    }

    const editingId = registrationDraft.editingPropertyId;
    const editingProperty = editingId
      ? registeredProperties.find((p) => p.id === editingId)
      : undefined;
    const hasExistingSchedules = (editingProperty?.schedules.length ?? 0) > 0;
    if (
      registrationDraft.pendingSchedules.length === 0 &&
      !hasExistingSchedules
    ) {
      return { success: false, message: "투어 시간을 1개 이상 추가해 주세요." };
    }

    const templates = loadUserStore(userKey).hostGuideTemplates;
    const nextTemplates = { ...templates };
    (Object.keys(registrationDraft.saveGuideDefaults) as HostGuideField[]).forEach(
      (field) => {
        if (registrationDraft.saveGuideDefaults[field]) {
          nextTemplates[field] = registrationDraft.guideDetail[field];
        }
      },
    );
    persistUserPatch({ hostGuideTemplates: nextTemplates });

    const schedules: HostPropertySchedule[] =
      registrationDraft.pendingSchedules.map((slot, index) => ({
        ...slot,
        id: `schedule-${Date.now()}-${index}`,
        enrolledCount: 0,
        capacity: SCHEDULE_CAPACITY,
        status: "pending",
      }));

    if (editingId) {
      const propertyId = editingId;
      let updatedProperty: RegisteredProperty | undefined;
      const next = registeredProperties.map((p) => {
        if (p.id !== propertyId) return p;
        updatedProperty = {
          ...p,
          creatorId: canonicalizeCreatorId(p.creatorId, userKey),
          tourUnit: registrationDraft.tourUnit,
          isTourUnitPrivate: registrationDraft.isTourUnitPrivate,
          tourComponents: [...registrationDraft.tourComponents],
          oneLineIntro: registrationDraft.oneLineIntro,
          tourDescription: registrationDraft.tourDescription ?? "",
          guideDetail: { ...registrationDraft.guideDetail },
          schedules:
            schedules.length > 0
              ? [...p.schedules, ...schedules]
              : p.schedules,
        };
        return updatedProperty;
      });
      persistProperties(next);
      persistUserPatch({ hostRegistrationDraft: null });
      setRegistrationDraft(createEmptyDraft());
      return { success: true, propertyId, property: updatedProperty };
    }

    const propertyId = `property-${Date.now()}`;
    const creatorId = userKey;
    const creatorName = authUser?.name?.trim() || DEFAULT_HOST_NAME;
    const adminCover = registrationDraft.kaptCode
      ? loadApartmentCoverMap()[registrationDraft.kaptCode]
      : undefined;
    const resolvedImage =
      adminCover ||
      registrationDraft.imageUrl ||
      TOUR_IMAGE_PLACEHOLDER;
    const newProperty: RegisteredProperty = {
      id: propertyId,
      creatorId,
      creatorName,
      name: registrationDraft.name,
      address: registrationDraft.address,
      district: registrationDraft.district,
      totalHouseholds: registrationDraft.totalHouseholds,
      constructionYearMonth: registrationDraft.constructionYearMonth,
      buildingAgeYears: registrationDraft.buildingAgeYears,
      floorAreaRatio: registrationDraft.floorAreaRatio,
      buildingCoverageRatio: registrationDraft.buildingCoverageRatio,
      tourUnit: registrationDraft.tourUnit,
      isTourUnitPrivate: registrationDraft.isTourUnitPrivate,
      tourComponents: [...registrationDraft.tourComponents],
      tourMateLabel: registrationDraft.tourMateLabel,
      oneLineIntro: registrationDraft.oneLineIntro,
      tourDescription: registrationDraft.tourDescription ?? "",
      kaptCode: registrationDraft.kaptCode,
      subwayStation: registrationDraft.subwayStation,
      useApprovalDate: registrationDraft.useApprovalDate,
      imageUrl: resolvedImage,
      photoUrl: registrationDraft.photoUrl,
      guideDetail: { ...registrationDraft.guideDetail },
      schedules,
      createdAt: new Date().toISOString(),
    };

    persistProperties([...registeredProperties, newProperty]);
    persistUserPatch({ hostRegistrationDraft: null });
    setRegistrationDraft(createEmptyDraft());
    setActivePropertyId(propertyId);
    return { success: true, propertyId, property: newProperty };
  }, [
    registrationDraft,
    registeredProperties,
    persistProperties,
    setActivePropertyId,
    userKey,
    authUser,
    persistUserPatch,
  ]);

  const confirmHostSchedule = useCallback(
    (propertyId: string, scheduleId: string) => {
      const property = registeredProperties.find((p) => p.id === propertyId);
      if (!property || !isTourCreator(property, authUser)) return;

      const next = registeredProperties.map((p) =>
        p.id === propertyId
          ? {
              ...p,
              schedules: p.schedules.map((s) =>
                s.id === scheduleId ? { ...s, status: "confirmed" as const } : s,
              ),
            }
          : p,
      );
      persistProperties(next);
    },
    [registeredProperties, persistProperties, authUser],
  );

  const completeHostSchedule = useCallback(
    (propertyId: string, scheduleId: string) => {
      const next = registeredProperties.map((p) =>
        p.id === propertyId
          ? {
              ...p,
              schedules: p.schedules.map((s) =>
                s.id === scheduleId
                  ? {
                      ...s,
                      status: "completed" as const,
                      completedAt: new Date().toISOString(),
                    }
                  : s,
              ),
            }
          : p,
      );
      persistProperties(next);
    },
    [registeredProperties, persistProperties, authUser],
  );

  const getBookingsForSchedule = useCallback(
    (scheduleId: string) =>
      allBookings.filter((b) => b.scheduleId === scheduleId),
    [allBookings],
  );

  const getCompletedSchedules = useCallback(
    () => getCompletedHostSchedules(registeredProperties),
    [registeredProperties],
  );

  const isBookingTourCompleted = useCallback(
    (bookingId: string) => {
      const booking = appliedBookings.find((b) => b.id === bookingId);
      if (!booking) return false;
      const property = registeredProperties.find(
        (p) => p.id === booking.propertyId,
      );
      const schedule = property?.schedules.find(
        (s) => s.id === booking.scheduleId,
      );
      return schedule?.status === "completed";
    },
    [appliedBookings, registeredProperties],
  );

  const updatePropertyTourComponents = useCallback(
    (propertyId: string, tourComponents: string[]) => {
      const property = registeredProperties.find((p) => p.id === propertyId);
      if (!property || !isTourCreator(property, authUser)) return;

      const next = registeredProperties.map((p) =>
        p.id === propertyId
          ? { ...p, tourComponents: [...tourComponents] }
          : p,
      );
      persistProperties(next);
    },
    [registeredProperties, persistProperties, authUser],
  );

  const syncGuestHiddenProperties = useCallback(
    (guestUserKey: string | null) => {
      if (!guestUserKey) {
        setGuestHiddenPropertyIds([]);
        return;
      }
      setGuestHiddenPropertyIds(
        loadUserStore(guestUserKey).guestHiddenPropertyIds,
      );
    },
    [],
  );

  const hideGuestProperty = useCallback(
    (propertyId: string) => {
      if (!userKey) {
        return { success: false, message: "로그인 후 삭제할 수 있어요." };
      }
      if (guestHiddenPropertyIds.includes(propertyId)) {
        return { success: true };
      }
      const next = [...guestHiddenPropertyIds, propertyId];
      setGuestHiddenPropertyIds(next);
      persistUserPatch({ guestHiddenPropertyIds: next });
      return { success: true };
    },
    [guestHiddenPropertyIds, persistUserPatch, userKey],
  );

  const deleteTourSchedule = useCallback(
    (propertyId: string, scheduleId: string) => {
      const property = registeredProperties.find((p) => p.id === propertyId);
      if (!property) {
        return { success: false, message: "투어를 찾을 수 없습니다." };
      }
      const schedule = property.schedules.find((s) => s.id === scheduleId);
      if (!schedule) {
        return { success: false, message: "투어 일정을 찾을 수 없습니다." };
      }
      if (!canDeleteTourCard(property, schedule, authUser)) {
        return {
          success: false,
          message:
            "삭제 권한이 없거나, 신청이 시작된 투어는 삭제할 수 없습니다.",
        };
      }

      const remainingSchedules = property.schedules.filter(
        (s) => s.id !== scheduleId,
      );
      const next =
        registeredProperties.map((p) =>
          p.id !== propertyId
            ? p
            : remainingSchedules.length === 0
              ? { ...p, schedules: [], deletedAt: new Date().toISOString() }
              : { ...p, schedules: remainingSchedules },
        );
      persistProperties(next);
      return { success: true };
    },
    [registeredProperties, persistProperties, authUser],
  );

  const checkIsTourCreator = useCallback(
    (propertyId: string) => {
      const property = registeredProperties.find((p) => p.id === propertyId);
      if (!property) return false;
      return isTourCreator(property, authUser);
    },
    [registeredProperties],
  );

  const addSchedulesToProperty = useCallback(
    (
      propertyId: string,
      slots: Omit<HostPropertySchedule, "id" | "enrolledCount" | "status">[],
    ) => {
      const property = registeredProperties.find((p) => p.id === propertyId);
      if (!property) {
        return { success: false, message: "투어를 찾을 수 없습니다." };
      }
      if (!isTourCreator(property, authUser)) {
        return { success: false, message: "이 투어를 수정할 권한이 없습니다." };
      }

      for (const slot of slots) {
        const overlap = property.schedules.some((existing) =>
          schedulesOverlap(existing, slot),
        );
        if (overlap) {
          return {
            success: false,
            message: "시간이 중복됩니다. 수정해주세요!",
          };
        }
      }

      const newSchedules: HostPropertySchedule[] = slots.map((slot, index) => ({
        ...slot,
        id: `schedule-${Date.now()}-${index}`,
        enrolledCount: 0,
        capacity: SCHEDULE_CAPACITY,
        status: "pending",
      }));

      const next = registeredProperties.map((p) =>
        p.id === propertyId
          ? { ...p, schedules: [...p.schedules, ...newSchedules] }
          : p,
      );
      persistProperties(next);
      return { success: true };
    },
    [registeredProperties, persistProperties, authUser],
  );

  const completePayment = useCallback(() => {
    if (!selectedScheduleId) {
      return { success: false, message: "선택된 일정이 없습니다." };
    }

    const schedule = guestSchedules.find((s) => s.id === selectedScheduleId);
    if (!schedule) {
      return { success: false, message: "일정을 찾을 수 없습니다." };
    }

    if (schedule.enrolledCount >= schedule.capacity) {
      return { success: false, message: "이미 마감된 일정입니다." };
    }

    if (!userKey) {
      return { success: false, message: "로그인 후 신청할 수 있습니다." };
    }

    const applicantId = userKey;
    const participantName =
      userInfo?.name?.trim() ||
      authUser?.name?.trim() ||
      DEFAULT_PARTICIPANT_NAME;
    const participantPhone =
      userInfo?.phone?.trim() && userInfo.phone !== DEFAULT_PHONE
        ? userInfo.phone.trim()
        : userInfo?.phone?.trim() || "-";

    const alreadyApplied = allBookings.some(
      (b) =>
        b.scheduleId === selectedScheduleId && b.applicantId === applicantId,
    );
    if (alreadyApplied) {
      return { success: false, message: "이미 신청한 일정입니다." };
    }

    const property = registeredProperties.find(
      (p) => p.id === schedule.apartmentId,
    );
    if (!property) {
      return { success: false, message: "투어 정보를 찾을 수 없습니다." };
    }

    const nextProperties = registeredProperties.map((p) =>
      p.id === property.id
        ? {
            ...p,
            schedules: p.schedules.map((s) =>
              s.id === selectedScheduleId
                ? { ...s, enrolledCount: s.enrolledCount + 1 }
                : s,
            ),
          }
        : p,
    );

    const booking: AppliedBooking = {
      version: 1,
      id: createApplicationId(),
      applicantId,
      scheduleId: schedule.id,
      propertyId: property.id,
      apartmentName: property.name,
      dateLabel: schedule.dateLabel,
      timeRange: schedule.timeRange,
      tourMateLabel: schedule.tourMateLabel,
      participantName,
      participantPhone,
      participantProfile: { ...profile },
      status: "applied",
      appliedAt: new Date().toISOString(),
      teamId: pickTeamId(applicantId),
      listingType: schedule.listingType,
      listingPrice: schedule.listingPrice,
      agencyLabel: schedule.agencyLabel,
      unitSummary: schedule.unitSummary,
      listingNote: schedule.listingNote,
    };

    const nextBookings = [...allBookings, booking];

    persistProperties(nextProperties);
    setAllBookings(nextBookings);
    saveBookingsStore(nextBookings);
    trackEvent(
      "apply_complete",
      {
        propertyId: property.id,
        propertyName: property.name,
        scheduleId: schedule.id,
      },
      "guest",
    );
    setSelectedScheduleId(null);
    setSelectedPropertyId(null);
    persistUserPatch({ selectedScheduleId: null });
    setApplicationSurveyCompleted(true);
    persistUserPatch({ applicationSurveyCompleted: true });

    return { success: true };
  }, [
    selectedScheduleId,
    guestSchedules,
    allBookings,
    userKey,
    userInfo,
    authUser,
    registeredProperties,
    persistProperties,
    profile,
  ]);

  const value = useMemo(
    () => ({
      profile,
      registeredProperties: propertiesView,
      registrationDraft,
      appliedBookings,
      selectedScheduleId,
      selectedPropertyId,
      activePropertyId,
      isHydrated,
      householdSurveyCompleted,
      applicationSurveyCompleted,
      guestSchedules,
      guestHiddenPropertyIds,
      setProfileField,
      selectSchedule,
      clearSelectedSchedule,
      isSurveyComplete,
      completePayment,
      getScheduleById,
      getPropertyById,
      availableScheduleCount,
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
      getCompletedSchedules,
      addSchedulesToProperty,
      deleteTourSchedule,
      isTourCreator: checkIsTourCreator,
      updatePropertyTourComponents,
      setActivePropertyId,
      isBookingTourCompleted,
      hideGuestProperty,
      syncGuestHiddenProperties,
    }),
    [
      profile,
      propertiesView,
      registrationDraft,
      appliedBookings,
      selectedScheduleId,
      selectedPropertyId,
      activePropertyId,
      isHydrated,
      householdSurveyCompleted,
      applicationSurveyCompleted,
      guestSchedules,
      guestHiddenPropertyIds,
      setProfileField,
      selectSchedule,
      clearSelectedSchedule,
      isSurveyComplete,
      completePayment,
      getScheduleById,
      getPropertyById,
      availableScheduleCount,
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
      getCompletedSchedules,
      addSchedulesToProperty,
      deleteTourSchedule,
      checkIsTourCreator,
      updatePropertyTourComponents,
      setActivePropertyId,
      isBookingTourCompleted,
      hideGuestProperty,
      syncGuestHiddenProperties,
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
