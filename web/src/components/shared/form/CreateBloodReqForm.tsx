/* eslint-disable react-hooks/incompatible-library */
"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";

import PopupModal from "../dashboard/PopupModal";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import Textarea from "@/components/ui/textarea";
import Select from "@/components/ui/select";

import handleAlert from "@/helpers/handleAlert";
import getApiErrorMessage from "@/helpers/getApiErrorMessage";

import { CreateBloodReq, UpdateBloodReq } from "@/types/bloodRequest.types";

import {
  useCreateBloodRequestMutation,
  useUpdateBloodRequestMutation,
} from "@/redux/feature/bloodRequestApi";

import blood_groups from "@/constants/bloodGroups";
import { Division, divisionByDistrict } from "@/constants/locations";

import {
  BLOOD_GROUP_LABEL,
  BloodGroup,
  URGENCY_OPTIONS,
} from "@/types/index.types";
import useCurrentUserContext from "@/hooks/useCurrentStoreContext";
import { useUpdateAdminBloodRequestMutation } from "@/redux/feature/admin/adminBloodRequestApi";

type Props = {
  bloodRequest?: UpdateBloodReq | null;
  open: boolean;
  setOpen: (open: boolean) => void;
};

const CreateBloodRequestForm = ({ bloodRequest, open, setOpen }: Props) => {
  const { isAdmin } = useCurrentUserContext();
  const [createBloodRequest, { isLoading: loadingCreate }] =
    useCreateBloodRequestMutation();
  const [updateAdminBloodRequest, { isLoading: adminLoading }] =
    useUpdateAdminBloodRequestMutation();
  const [updateBloodRequest, { isLoading: userLoading }] =
    useUpdateBloodRequestMutation();

  const loadingUpdate = adminLoading || userLoading;

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<CreateBloodReq>();

  const selectedDivision = watch("division");
  const districtRegister = register("district", {
    required: "District is required",
  });

  useEffect(() => {
    if (!open) return;

    if (bloodRequest) {
      reset({
        patientName: bloodRequest.patientName,
        bloodGroup: bloodRequest.bloodGroup,
        unitsNeeded: bloodRequest.unitsNeeded,
        hospitalName: bloodRequest.hospitalName,
        division: bloodRequest.division,
        district: bloodRequest.district,
        urgency: bloodRequest.urgency,
        neededDate: bloodRequest.neededDate,
        contactPhone: bloodRequest.contactPhone,
        details: bloodRequest.details,
      });

      setValue("district", bloodRequest.district as Division);
    } else {
      reset();
    }
  }, [bloodRequest, open, reset, setValue]);
  const isEdit = !!bloodRequest;
  const isLoading = loadingCreate || loadingUpdate;

  const onsubmit = async (data: CreateBloodReq) => {
    try {
      const res = isEdit
        ? isAdmin
          ? await updateAdminBloodRequest({
              id: bloodRequest.id,
              ...data,
            }).unwrap()
          : await updateBloodRequest({
              id: bloodRequest.id,
              ...data,
            }).unwrap()
        : await createBloodRequest(data).unwrap();

      if (res.success) {
        reset();
        setOpen(false);
      }

      handleAlert(res.success, res.message);
    } catch (err) {
      handleAlert(false, getApiErrorMessage(err));
    }
  };

  return (
    <>
      {open && (
        <PopupModal
          className="max-w-xl"
          onClose={() => setOpen(false)}
          label={isEdit ? "Edit Blood Request" : "Add New Blood Request"}
        >
          <form
            onSubmit={handleSubmit(onsubmit)}
            className="grid grid-cols-1 gap-5 md:grid-cols-2"
          >
            <Input
              label="Patient Name *"
              placeholder="Enter patient name"
              {...register("patientName", {
                required: "Patient name is required",
              })}
              error={errors.patientName}
            />

            <Select
              label="Blood Group *"
              {...register("bloodGroup", {
                required: "Blood group is required",
              })}
              error={errors.bloodGroup}
            >
              <option value="">Select Blood Group</option>
              {blood_groups.map((item) => (
                <option key={item} value={item}>
                  {BLOOD_GROUP_LABEL[item as BloodGroup] ?? item}
                </option>
              ))}
            </Select>

            <Input
              label="Units Needed *"
              type="number"
              placeholder="Enter units needed"
              {...register("unitsNeeded", {
                required: "Units needed is required",
                valueAsNumber: true,
                min: {
                  value: 1,
                  message: "Minimum 1 unit required",
                },
              })}
              error={errors.unitsNeeded}
            />

            <Input
              label="Hospital Name *"
              placeholder="Enter hospital name"
              {...register("hospitalName", {
                required: "Hospital name is required",
              })}
              error={errors.hospitalName}
            />

            <Select
              label="Division *"
              {...register("division", {
                required: "Division is required",
                onChange: () => {
                  setValue("district", null, {
                    shouldValidate: true,
                  });
                },
              })}
              error={errors.division}
            >
              <option value="">Select Division</option>
              {Division.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>

            <Select
              label="District *"
              disabled={!selectedDivision}
              {...districtRegister}
              value={watch("district") ?? ""}
              error={errors.district}
            >
              <option value="">
                {selectedDivision
                  ? "Select District"
                  : "Please select a Division first"}
              </option>

              {divisionByDistrict(selectedDivision)?.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>

            <Select
              label="Urgency *"
              {...register("urgency", {
                required: "Urgency is required",
              })}
              error={errors.urgency}
            >
              <option value="">Select Urgency</option>
              {URGENCY_OPTIONS.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </Select>

            <Input
              label="Needed Date"
              type="date"
              {...register("neededDate")}
              error={errors.neededDate}
            />
            <div className="md:col-span-2">
              <Input
                label="Contact Phone *"
                placeholder="Enter contact phone"
                {...register("contactPhone", {
                  required: "Contact phone is required",
                })}
                error={errors.contactPhone}
              />
            </div>

            <div className="md:col-span-2">
              <Textarea
                label="Additional Details"
                placeholder="Enter additional details"
                {...register("details")}
                error={errors.details}
              />
            </div>

            <div className="col-span-1 md:col-span-2">
              <Button
                loading={isLoading}
                disabled={isLoading}
                type="submit"
                className="w-full"
              >
                {isEdit ? "Update Blood Request" : "Save Blood Request"}
              </Button>
            </div>
          </form>
        </PopupModal>
      )}
    </>
  );
};

export default CreateBloodRequestForm;
