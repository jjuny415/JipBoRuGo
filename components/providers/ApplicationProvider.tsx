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
import { SCHEDULE_CAPACITY, DEFAULT_PARTICIPANT_NAME, DEFAULT_PHONE } from "@/lib/constants";
import { createApplicationId } from "@/lib/application-booking";
import { createEmptyDraft } from "@/lib/host-defaults";
import {
  registeredToGuestSchedules,
  schedulesOverlap,
  getCompletedHostSchedules,
} from "@/lib/host-utils";
import { MAX_BEST_REVIEWS } from "@/lib/review-presets";
import { pickTeamId } from "@/lib/team-colors";
import {
  canDeleteTourCard,
  getAuthUserKey,
  isTourCreator,
  syncExpiredTourSchedules,
} from "@/lib/tour-card";
import { buildReviewSummary, sortReviewsForDisplay } from "@/lib/review-utils";
import {
  loadActivePropertyId,
  loadApplicationSurveyCompleted,
  loadAuthUser,
  loadBestReviewIds,
  loadBookings,
  loadGuestHiddenPropertyIds,
  loadHostGuideTemplates,
  loadHostRegistrationDraft,
  loadHouseholdSurveyCompleted,
  loadProfile,
  loadRegisteredProperties,
  loadReviews,
  loadSelectedScheduleId,
  loadUserInfo,
  saveActivePropertyId,
  saveApplicationSurveyCompleted,
  saveBestReviewIds,
  saveBookings,
  saveGuestHiddenPropertyIds,
  saveHostGuideTemplates,
  saveHostRegistrationDraft,
  saveHouseholdSurveyCompleted,
  saveProfile,
  saveRegisteredProperties,
  saveReviews,
  saveSelectedScheduleId,
} from "@/lib/storage";
import {
  BLANK_PROFILE,
  type ParticipantProfile,
  type ProfileField,
} from "@/types/application";
import type {
  HostGuideDetail,
  HostGuideField,
  HostPropertySchedule,
  HostRegistrationDraft,
  RegisteredProperty,
} from "@/types/host-property";
import type { AppliedBooking, TourSchedule, CompletedHostSchedule } from "@/types/schedule";
import type { ReviewDraft, ReviewSummary, TourReview } from "@/types/review";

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
  /** 현재 미래주민이 메인에서 숨긴 단지 ID */
  guestHiddenPropertyIds: string[];
  setProfileField: (field: ProfileField, value: string) => void;
  completeHouseholdSurvey: (composition: string) => void;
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
  approveOwnerSchedule: (propertyId: string, scheduleId: string) => void;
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
  reviews: TourReview[];
  bestReviewIds: string[];
  submitReview: (
    bookingId: string,
    draft: ReviewDraft,
  ) => { success: boolean; message?: string; hostKey?: string };
  getReviewSummary: (hostKey: string) => ReviewSummary;
  getReviewsForHost: (hostKey: string) => TourReview[];
  hasReviewForBooking: (bookingId: string) => boolean;
  isBookingTourCompleted: (bookingId: string) => boolean;
  getPrimaryHostKey: () => string | null;
  replyToReview: (reviewId: string, reply: string) => void;
  toggleBestReview: (
    reviewId: string,
  ) => { success: boolean; message?: string };
  suspendReview: (reviewId: string) => void;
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
  const [profile, setProfile] = useState<ParticipantProfile>(BLANK_PROFILE);
  const [registeredProperties, setRegisteredProperties] = useState<
    RegisteredProperty[]
  >([]);
  const [registrationDraft, setRegistrationDraft] =
    useState<HostRegistrationDraft>(createEmptyDraft());
  const [appliedBookings, setAppliedBookings] = useState<AppliedBooking[]>([]);
  const [selectedScheduleId, setSelectedScheduleId] = useState<string | null>(
    null,
  );
  const [selectedPropertyId, setSelectedPropertyId] = useState<string | null>(
    null,
  );
  const [activePropertyId, setActivePropertyIdState] = useState<string | null>(
    null,
  );
  const [reviews, setReviews] = useState<TourReview[]>([]);
  const [bestReviewIds, setBestReviewIds] = useState<string[]>([]);
  const [householdSurveyCompleted, setHouseholdSurveyCompleted] = useState(false);
  const [applicationSurveyCompleted, setApplicationSurveyCompleted] =
    useState(false);
  const [guestHiddenPropertyIds, setGuestHiddenPropertyIds] = useState<string[]>(
    [],
  );
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const loaded = loadRegisteredProperties();
    const properties = syncExpiredTourSchedules(loaded);
    const savedDraft = loadHostRegistrationDraft();
    const templates = loadHostGuideTemplates();

    setProfile(loadProfile());
    setRegisteredProperties(properties);
    if (properties !== loaded) {
      saveRegisteredProperties(properties);
    }
    setRegistrationDraft(
      savedDraft ?? {
        ...createEmptyDraft(),
        guideDetail: templates,
      },
    );
    setAppliedBookings(loadBookings());
    setSelectedScheduleId(loadSelectedScheduleId());
    setActivePropertyIdState(loadActivePropertyId());
    setReviews(loadReviews());
    setBestReviewIds(loadBestReviewIds());
    setHouseholdSurveyCompleted(loadHouseholdSurveyCompleted());
    setApplicationSurveyCompleted(loadApplicationSurveyCompleted());
    const authUser = loadAuthUser();
    setGuestHiddenPropertyIds(
      loadGuestHiddenPropertyIds(getAuthUserKey(authUser) ?? ""),
    );
    setIsHydrated(true);
  }, []);

  const persistProperties = useCallback((properties: RegisteredProperty[]) => {
    setRegisteredProperties(properties);
    saveRegisteredProperties(properties);
  }, []);

  const updateRegistrationDraft = useCallback(
    (patch: Partial<HostRegistrationDraft>) => {
      setRegistrationDraft((prev) => {
        const next = { ...prev, ...patch };
        saveHostRegistrationDraft(next);
        return next;
      });
    },
    [],
  );

  const resetRegistrationDraft = useCallback((editingPropertyId?: string) => {
    const templates = loadHostGuideTemplates();
    const draft: HostRegistrationDraft = {
      ...createEmptyDraft(),
      guideDetail: { ...templates },
      editingPropertyId,
    };
    setRegistrationDraft(draft);
    saveHostRegistrationDraft(draft);
  }, []);

  const setProfileField = useCallback((field: ProfileField, value: string) => {
    setProfile((prev) => {
      const next = { ...prev, [field]: value };
      saveProfile(next);
      return next;
    });
  }, []);

  const completeHouseholdSurvey = useCallback((composition: string) => {
    setProfile((prev) => {
      const next = { ...prev, householdComposition: composition };
      saveProfile(next);
      return next;
    });
    setHouseholdSurveyCompleted(true);
    saveHouseholdSurveyCompleted(true);
  }, []);

  const selectSchedule = useCallback(
    (scheduleId: string, propertyId?: string) => {
      setSelectedScheduleId(scheduleId);
      saveSelectedScheduleId(scheduleId);
      if (propertyId) {
        setSelectedPropertyId(propertyId);
      }
    },
    [],
  );

  const clearSelectedSchedule = useCallback(() => {
    setSelectedScheduleId(null);
    setSelectedPropertyId(null);
    saveSelectedScheduleId(null);
  }, []);

  const setActivePropertyId = useCallback((propertyId: string | null) => {
    setActivePropertyIdState(propertyId);
    saveActivePropertyId(propertyId);
  }, []);

  const guestSchedules = useMemo(
    () => syncGuestSchedulesFromProperties(registeredProperties),
    [registeredProperties],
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
    (id: string) => registeredProperties.find((p) => p.id === id),
    [registeredProperties],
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
    if (registrationDraft.pendingSchedules.length === 0) {
      return { success: false, message: "임장 시간을 1개 이상 추가해 주세요." };
    }

    const templates = loadHostGuideTemplates();
    const nextTemplates = { ...templates };
    (Object.keys(registrationDraft.saveGuideDefaults) as HostGuideField[]).forEach(
      (field) => {
        if (registrationDraft.saveGuideDefaults[field]) {
          nextTemplates[field] = registrationDraft.guideDetail[field];
        }
      },
    );
    saveHostGuideTemplates(nextTemplates);

    const schedules: HostPropertySchedule[] =
      registrationDraft.pendingSchedules.map((slot, index) => ({
        ...slot,
        id: `schedule-${Date.now()}-${index}`,
        enrolledCount: 0,
        capacity: SCHEDULE_CAPACITY,
        status: "pending",
      }));

    if (registrationDraft.editingPropertyId) {
      const propertyId = registrationDraft.editingPropertyId;
      let updatedProperty: RegisteredProperty | undefined;
      const next = registeredProperties.map((p) => {
        if (p.id !== propertyId) return p;
        updatedProperty = {
          ...p,
          tourUnit: registrationDraft.tourUnit,
          isTourUnitPrivate: registrationDraft.isTourUnitPrivate,
          tourComponents: [...registrationDraft.tourComponents],
          oneLineIntro: registrationDraft.oneLineIntro,
          guideDetail: { ...registrationDraft.guideDetail },
          schedules: [...p.schedules, ...schedules],
        };
        return updatedProperty;
      });
      persistProperties(next);
      saveHostRegistrationDraft(null);
      setRegistrationDraft(createEmptyDraft());
      return { success: true, propertyId, property: updatedProperty };
    }

    const propertyId = `property-${Date.now()}`;
    const authUser = loadAuthUser();
    const creatorId = getAuthUserKey(authUser) ?? "";
    const creatorName = authUser?.name?.trim() || "동네가이드";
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
      kaptCode: registrationDraft.kaptCode,
      subwayStation: registrationDraft.subwayStation,
      useApprovalDate: registrationDraft.useApprovalDate,
      imageUrl: registrationDraft.imageUrl,
      photoUrl: registrationDraft.photoUrl,
      guideDetail: { ...registrationDraft.guideDetail },
      schedules,
      createdAt: new Date().toISOString(),
    };

    persistProperties([...registeredProperties, newProperty]);
    saveHostRegistrationDraft(null);
    setRegistrationDraft(createEmptyDraft());
    setActivePropertyId(propertyId);
    return { success: true, propertyId, property: newProperty };
  }, [
    registrationDraft,
    registeredProperties,
    persistProperties,
    setActivePropertyId,
  ]);

  const confirmHostSchedule = useCallback(
    (propertyId: string, scheduleId: string) => {
      const property = registeredProperties.find((p) => p.id === propertyId);
      if (!property || !isTourCreator(property, loadAuthUser())) return;

      const next = registeredProperties.map((p) =>
        p.id === propertyId
          ? {
              ...p,
              schedules: p.schedules.map((s) =>
                s.id === scheduleId ? { ...s, status: "host_confirmed" as const } : s,
              ),
            }
          : p,
      );
      persistProperties(next);
    },
    [registeredProperties, persistProperties],
  );

  const approveOwnerSchedule = useCallback(
    (propertyId: string, scheduleId: string) => {
      const next = registeredProperties.map((p) =>
        p.id === propertyId
          ? {
              ...p,
              schedules: p.schedules.map((s) =>
                s.id === scheduleId && s.status === "host_confirmed"
                  ? { ...s, status: "confirmed" as const }
                  : s,
              ),
            }
          : p,
      );
      persistProperties(next);
    },
    [registeredProperties, persistProperties],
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
    [registeredProperties, persistProperties],
  );

  const getBookingsForSchedule = useCallback(
    (scheduleId: string) =>
      appliedBookings.filter((b) => b.scheduleId === scheduleId),
    [appliedBookings],
  );

  const getCompletedSchedules = useCallback(
    () => getCompletedHostSchedules(registeredProperties),
    [registeredProperties],
  );

  const getPrimaryHostKey = useCallback(() => {
    if (activePropertyId) return activePropertyId;
    return registeredProperties[0]?.id ?? null;
  }, [activePropertyId, registeredProperties]);

  const hasReviewForBooking = useCallback(
    (bookingId: string) => reviews.some((r) => r.bookingId === bookingId),
    [reviews],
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

  const getReviewsForHost = useCallback(
    (hostKey: string) =>
      sortReviewsForDisplay(
        reviews.filter((r) => r.hostKey === hostKey),
        bestReviewIds,
      ),
    [reviews, bestReviewIds],
  );

  const getReviewSummary = useCallback(
    (hostKey: string) => {
      const property = registeredProperties.find((p) => p.id === hostKey);
      const hostDisplayName =
        property?.tourMateLabel ??
        reviews.find((r) => r.hostKey === hostKey)?.hostDisplayName ??
        "동네가이드";
      return buildReviewSummary(
        hostKey,
        hostDisplayName,
        reviews,
        bestReviewIds,
      );
    },
    [registeredProperties, reviews, bestReviewIds],
  );

  const submitReview = useCallback(
    (bookingId: string, draft: ReviewDraft) => {
      const booking = appliedBookings.find((b) => b.id === bookingId);
      if (!booking) {
        return { success: false, message: "신청 정보를 찾을 수 없습니다." };
      }
      if (!isBookingTourCompleted(bookingId)) {
        return { success: false, message: "임장이 완료된 후 리뷰를 작성할 수 있습니다." };
      }
      if (hasReviewForBooking(bookingId)) {
        return { success: false, message: "이미 작성한 리뷰가 있습니다." };
      }

      const review: TourReview = {
        id: `review-${Date.now()}`,
        hostKey: booking.propertyId,
        hostDisplayName: booking.tourMateLabel,
        scheduleId: booking.scheduleId,
        bookingId: booking.id,
        participantName: booking.participantName,
        starRating: draft.starRating,
        presetScoreIds: draft.presetScoreIds,
        presetReviewTexts: draft.presetReviewTexts,
        customMessage: draft.customMessage,
        isBest: false,
        isSuspended: false,
        createdAt: new Date().toISOString(),
      };

      const next = [...reviews, review];
      setReviews(next);
      saveReviews(next);
      return { success: true, hostKey: booking.propertyId };
    },
    [appliedBookings, reviews, isBookingTourCompleted, hasReviewForBooking],
  );

  const replyToReview = useCallback(
    (reviewId: string, reply: string) => {
      const next = reviews.map((r) =>
        r.id === reviewId ? { ...r, hostReply: reply } : r,
      );
      setReviews(next);
      saveReviews(next);
    },
    [reviews],
  );

  const toggleBestReview = useCallback(
    (reviewId: string) => {
      const isAlreadyBest = bestReviewIds.includes(reviewId);
      if (isAlreadyBest) {
        const next = bestReviewIds.filter((id) => id !== reviewId);
        setBestReviewIds(next);
        saveBestReviewIds(next);
        const nextReviews = reviews.map((r) =>
          r.id === reviewId ? { ...r, isBest: false } : r,
        );
        setReviews(nextReviews);
        saveReviews(nextReviews);
        return { success: true };
      }

      if (bestReviewIds.length >= MAX_BEST_REVIEWS) {
        return {
          success: false,
          message: `베스트 리뷰는 최대 ${MAX_BEST_REVIEWS}개까지 선정할 수 있습니다.`,
        };
      }

      const next = [...bestReviewIds, reviewId];
      setBestReviewIds(next);
      saveBestReviewIds(next);
      const nextReviews = reviews.map((r) =>
        r.id === reviewId ? { ...r, isBest: true } : r,
      );
      setReviews(nextReviews);
      saveReviews(nextReviews);
      return { success: true };
    },
    [bestReviewIds, reviews],
  );

  const suspendReview = useCallback(
    (reviewId: string) => {
      const next = reviews.map((r) =>
        r.id === reviewId ? { ...r, isSuspended: true, isBest: false } : r,
      );
      setReviews(next);
      saveReviews(next);
      const nextBest = bestReviewIds.filter((id) => id !== reviewId);
      setBestReviewIds(nextBest);
      saveBestReviewIds(nextBest);
    },
    [reviews, bestReviewIds],
  );

  const updatePropertyTourComponents = useCallback(
    (propertyId: string, tourComponents: string[]) => {
      const property = registeredProperties.find((p) => p.id === propertyId);
      if (!property || !isTourCreator(property, loadAuthUser())) return;

      const next = registeredProperties.map((p) =>
        p.id === propertyId
          ? { ...p, tourComponents: [...tourComponents] }
          : p,
      );
      persistProperties(next);
    },
    [registeredProperties, persistProperties],
  );

  const syncGuestHiddenProperties = useCallback((guestUserKey: string | null) => {
    if (!guestUserKey) {
      setGuestHiddenPropertyIds([]);
      return;
    }
    setGuestHiddenPropertyIds(loadGuestHiddenPropertyIds(guestUserKey));
  }, []);

  const hideGuestProperty = useCallback(
    (propertyId: string) => {
      const guestUserKey = getAuthUserKey(loadAuthUser());
      if (!guestUserKey) {
        return { success: false, message: "로그인 후 삭제할 수 있어요." };
      }
      if (guestHiddenPropertyIds.includes(propertyId)) {
        return { success: true };
      }
      const next = [...guestHiddenPropertyIds, propertyId];
      setGuestHiddenPropertyIds(next);
      saveGuestHiddenPropertyIds(guestUserKey, next);
      return { success: true };
    },
    [guestHiddenPropertyIds],
  );

  const deleteTourSchedule = useCallback(
    (propertyId: string, scheduleId: string) => {
      const authUser = loadAuthUser();
      const property = registeredProperties.find((p) => p.id === propertyId);
      if (!property) {
        return { success: false, message: "매물을 찾을 수 없습니다." };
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
        remainingSchedules.length === 0
          ? registeredProperties.filter((p) => p.id !== propertyId)
          : registeredProperties.map((p) =>
              p.id === propertyId
                ? { ...p, schedules: remainingSchedules }
                : p,
            );
      persistProperties(next);
      return { success: true };
    },
    [registeredProperties, persistProperties],
  );

  const checkIsTourCreator = useCallback(
    (propertyId: string) => {
      const property = registeredProperties.find((p) => p.id === propertyId);
      if (!property) return false;
      return isTourCreator(property, loadAuthUser());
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
        return { success: false, message: "매물을 찾을 수 없습니다." };
      }
      if (!isTourCreator(property, loadAuthUser())) {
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
    [registeredProperties, persistProperties],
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

    const authUser = loadAuthUser();
    const userInfo = loadUserInfo();
    const applicantId =
      getAuthUserKey(authUser) ?? `guest-anon-${Date.now()}`;
    const participantName =
      userInfo?.name?.trim() ||
      authUser?.name?.trim() ||
      DEFAULT_PARTICIPANT_NAME;
    const participantPhone =
      userInfo?.phone?.trim() && userInfo.phone !== DEFAULT_PHONE
        ? userInfo.phone.trim()
        : userInfo?.phone?.trim() || "-";

    const alreadyApplied = appliedBookings.some(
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
      return { success: false, message: "매물 정보를 찾을 수 없습니다." };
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

    const nextBookings = [...appliedBookings, booking];

    persistProperties(nextProperties);
    setAppliedBookings(nextBookings);
    saveBookings(nextBookings);
    setSelectedScheduleId(null);
    setSelectedPropertyId(null);
    saveSelectedScheduleId(null);
    setApplicationSurveyCompleted(true);
    saveApplicationSurveyCompleted(true);

    return { success: true };
  }, [
    selectedScheduleId,
    guestSchedules,
    appliedBookings,
    registeredProperties,
    persistProperties,
    profile,
  ]);

  const value = useMemo(
    () => ({
      profile,
      registeredProperties,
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
      completeHouseholdSurvey,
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
      approveOwnerSchedule,
      completeHostSchedule,
      getBookingsForSchedule,
      getCompletedSchedules,
      addSchedulesToProperty,
      deleteTourSchedule,
      isTourCreator: checkIsTourCreator,
      updatePropertyTourComponents,
      setActivePropertyId,
      reviews,
      bestReviewIds,
      submitReview,
      getReviewSummary,
      getReviewsForHost,
      hasReviewForBooking,
      isBookingTourCompleted,
      getPrimaryHostKey,
      replyToReview,
      toggleBestReview,
      suspendReview,
      hideGuestProperty,
      syncGuestHiddenProperties,
    }),
    [
      profile,
      registeredProperties,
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
      completeHouseholdSurvey,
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
      approveOwnerSchedule,
      completeHostSchedule,
      getBookingsForSchedule,
      getCompletedSchedules,
      addSchedulesToProperty,
      deleteTourSchedule,
      checkIsTourCreator,
      updatePropertyTourComponents,
      setActivePropertyId,
      reviews,
      bestReviewIds,
      submitReview,
      getReviewSummary,
      getReviewsForHost,
      hasReviewForBooking,
      isBookingTourCompleted,
      getPrimaryHostKey,
      replyToReview,
      toggleBestReview,
      suspendReview,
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
