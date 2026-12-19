"use client";

import type { LucideIcon } from "lucide-react";
import getApiErrorMessage from "@/helpers/getApiErrorMessage";
import MenuItem from "@/components/layout/dashboard/MenuItem";
import { Ban, CheckCheck, CircleCheck, CircleX, Trash } from "lucide-react";
import handleAlert, { handleConfirm } from "@/helpers/handleAlert";
import {
  useCancelMyBloodRequestMutation,
  useDeleteBloodRequestMutation,
} from "@/redux/feature/bloodRequestApi";
import {
  useAdminBloodReqApprovalMutation,
  useDeleteAdminBloodRequestMutation,
} from "@/redux/feature/admin/adminBloodRequestApi";
import { RequestStatus } from "@/types/index.types";
import useCurrentUserContext from "@/hooks/useCurrentStoreContext";

export const ADMIN_TRANSITIONS: Record<string, readonly string[]> = {
  pending: ["approved", "rejected", "cancelled"],
  approved: ["completed", "cancelled", "rejected"],
  rejected: ["approved"],
  completed: [],
  cancelled: [],
};

export const USER_TRANSITIONS: Record<string, readonly string[]> = {
  pending: ["cancelled"],
  approved: ["completed"],
  rejected: [],
  completed: [],
  cancelled: [],
};

export const STATUS_ACTION: Record<
  string,
  { label: string; icon: LucideIcon; danger?: boolean }
> = {
  approved: { label: "Approve", icon: CircleCheck },
  completed: { label: "Mark completed", icon: CheckCheck },
  rejected: { label: "Reject", icon: CircleX, danger: true },
  cancelled: { label: "Cancel request", icon: Ban, danger: true },
};

interface RequestStatusMenuProps {
  id: string;
  status: string;
}

const RequestStatusMenu = ({ id, status }: RequestStatusMenuProps) => {
  const { isAdmin } = useCurrentUserContext();

  const [cancelMyBloodRequest] = useCancelMyBloodRequestMutation();
  const [AdminBloodReqApproval] = useAdminBloodReqApprovalMutation();
  const [deleteBloodRequest] = useDeleteBloodRequestMutation();
  const [deleteAdminBloodRequest] = useDeleteAdminBloodRequestMutation();

  const nextStatuses = isAdmin
    ? (ADMIN_TRANSITIONS[status] ?? [])
    : (USER_TRANSITIONS[status] ?? []);

  if (nextStatuses.length === 0) return null;

  console.log(isAdmin);
  
  const handleUpdateStatus = async (next: string) => {
    const action = STATUS_ACTION[next];

    if (action) {
      const ok = await handleConfirm(`${action.label}?`);
      if (!ok) return;
    }
    try {
      const res = isAdmin
        ? await AdminBloodReqApproval({
            id: id,
            status: next as RequestStatus,
          }).unwrap()
        : await cancelMyBloodRequest({
            id: id,
            status: next as "completed" | "cancelled",
          }).unwrap();
      handleAlert(res.success, res.message);
    } catch (err) {
      handleAlert(false, getApiErrorMessage(err));
    }
  };

  const handleDelete = async (id: string) => {
    const confirmed = await handleConfirm(
      "Are you sure you want to delete this blood request?",
    );
    if (!confirmed) return;
    try {
      const res = isAdmin
        ? await deleteAdminBloodRequest({ id }).unwrap()
        : await deleteBloodRequest({ id }).unwrap();

      handleAlert(res.success, res.message);
    } catch (err) {
      handleAlert(false, getApiErrorMessage(err));
    }
  };
  return (
    <>
      {nextStatuses.map((next) => {
        const action = STATUS_ACTION[next];
        if (!action) return null;
        const Icon = action.icon;

        return (
          <MenuItem
            key={next}
            icon={<Icon size={15} />}
            label={action.label}
            danger={action.danger}
            className="rounded-none! px-4 py-2! text-sm!"
            onClick={() => handleUpdateStatus(next)}
          />
        );
      })}
      <MenuItem
        icon={<Trash size={15} />}
        label="Delete"
        className="rounded-none! px-4 py-2! text-sm!"
        onClick={() => handleDelete(id)}
      />
    </>
  );
};

export default RequestStatusMenu;
