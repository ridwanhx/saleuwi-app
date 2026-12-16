import { LevelScope } from "@/app/generated/prisma/client";
import { AssignUserRolePayload, UserRoleFormState } from "../_types/user-role";

export function validateUserRoleForm(
  form: UserRoleFormState,
  selectedScope?: LevelScope
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!form.userId.trim()) {
    errors.userId = "User wajib dipilih";
  }

  const parsedRoleId = Number(form.roleId);
  if (!Number.isInteger(parsedRoleId) || parsedRoleId <= 0) {
    errors.roleId = "Role wajib dipilih";
  }

  if (selectedScope === "RW" && !form.rwId.trim()) {
    errors.rwId = "RW wajib dipilih untuk role scope RW";
  }

  if (selectedScope === "RT" && !form.rtId.trim()) {
    errors.rtId = "RT wajib dipilih untuk role scope RT";
  }

  if (!form.berlakuMulai.trim()) {
    errors.berlakuMulai = "Tanggal berlaku mulai wajib diisi";
  }

  if (form.berlakuMulai && form.berlakuSampai) {
    if (new Date(form.berlakuSampai) < new Date(form.berlakuMulai)) {
      errors.berlakuSampai = "Tanggal berakhir tidak boleh sebelum tanggal mulai";
    }
  }

  return errors;
}

export function toAssignUserRolePayload(
  form: UserRoleFormState,
  selectedScope?: LevelScope
): AssignUserRolePayload {
  return {
    userId: form.userId.trim(),
    roleId: Number(form.roleId),
    rwId: selectedScope === "SELF" ? null : form.rwId.trim() || null,
    rtId: selectedScope && selectedScope !== "RT" ? null : form.rtId.trim() || null,
    berlakuMulai: form.berlakuMulai || undefined,
    berlakuSampai: form.berlakuSampai || null,
    deactivatePreviousSameRole: form.deactivatePreviousSameRole,
  };
}