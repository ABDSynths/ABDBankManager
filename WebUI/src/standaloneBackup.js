/**
 * @file standaloneBackup.js
 * @brief Puente Standalone para Backup y Restauración versionada de la librería (<BanksRoot>).
 */

import { openWorkspaceBackupModal } from "@abdsynths/shared/components/BankManager/index.js";
import {
  applyWorkspaceBackup,
  createWorkspaceBackup,
  inspectBackupRestorePlan,
} from "@abdsynths/bank-manager-workspace";

export function openStandaloneBackupModal({ driver, view, scopeModels = [], locale = "es", refresh, setStatus }) {
  return openWorkspaceBackupModal({
    banks: view?.state?.banks || [],
    scopeModels,
    modelCatalog: view?.options?.modelCatalog || [],
    locale,
    onCreateBackup: (opts) => createWorkspaceBackup({ driver, ...opts }),
    onInspectBackupPlan: (opts) => inspectBackupRestorePlan({ driver, ...opts }),
    onApplyBackup: (opts) => applyWorkspaceBackup({ driver, ...opts }),
    onRestored: async () => {
      await refresh?.();
      setStatus?.(locale === "es" ? "Restauración completada" : "Restore completed");
    },
  });
}
