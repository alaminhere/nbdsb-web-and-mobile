import type { Dispatch, UnknownAction } from "@reduxjs/toolkit";
import baseApi from "@/redux/feature/baseApi";
import { socket } from "./socket";
import { clearAllRooms } from "./rooms";

export function clearLocalSession(dispatch: Dispatch<UnknownAction>) {
  socket.disconnect();
  clearAllRooms();
  dispatch(baseApi.util.resetApiState());
}

let manualLogoutInProgress = false;

export const startManualLogout = () => {
  manualLogoutInProgress = true;
};

export const finishManualLogout = () => {
  manualLogoutInProgress = false;
};

export const isManualLogoutInProgress = () => manualLogoutInProgress;
