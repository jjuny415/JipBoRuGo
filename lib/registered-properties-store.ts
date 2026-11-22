// Page: Layout-7.1.x — registeredProperties localStorage + Firestore 동기화

import {
  fetchPropertiesFromFirestore,
  mergeRegisteredProperties,
  syncPropertiesToFirestore,
} from "@/lib/firebase-properties";
import {
  loadRegisteredProperties,
  saveRegisteredProperties,
} from "@/lib/storage";
import type { RegisteredProperty } from "@/types/host-property";

export const REGISTERED_PROPERTIES_SYNCED_EVENT =
  "zipborugo:registered-properties-synced";

function isBrowser() {
  return typeof window !== "undefined";
}

export function loadRegisteredPropertiesStore(): RegisteredProperty[] {
  return loadRegisteredProperties();
}

export function saveRegisteredPropertiesLocal(
  properties: RegisteredProperty[],
) {
  saveRegisteredProperties(properties);
}

function pushRegisteredPropertiesToCloud(properties: RegisteredProperty[]) {
  void syncPropertiesToFirestore(properties).catch((error) => {
    console.warn(
      "Firestore Properties 동기화 실패 (로컬 데이터는 유지됩니다):",
      error,
    );
  });
}

export function saveRegisteredPropertiesStore(
  properties: RegisteredProperty[],
  options?: { skipCloud?: boolean },
) {
  saveRegisteredPropertiesLocal(properties);
  if (!options?.skipCloud) {
    pushRegisteredPropertiesToCloud(properties);
  }
}

/** Firestore ↔ local 병합 (앱 시작·동기화 이벤트) */
export async function refreshRegisteredPropertiesFromCloud(): Promise<
  RegisteredProperty[]
> {
  const local = loadRegisteredPropertiesStore();

  try {
    const remote = await fetchPropertiesFromFirestore();

    if (remote.length === 0) {
      if (local.length > 0) {
        pushRegisteredPropertiesToCloud(local);
      }
      return local;
    }

    const merged = mergeRegisteredProperties(local, remote);
    saveRegisteredPropertiesLocal(merged);
    pushRegisteredPropertiesToCloud(merged);

    if (isBrowser()) {
      window.dispatchEvent(new CustomEvent(REGISTERED_PROPERTIES_SYNCED_EVENT));
    }

    return merged;
  } catch (error) {
    console.warn(
      "Firestore Properties 불러오기 실패 (로컬 데이터 사용):",
      error,
    );
    return local;
  }
}
