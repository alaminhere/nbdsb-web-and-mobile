"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useForm } from "react-hook-form";
import { Loader, Plus, X } from "lucide-react";

import PopupModal from "../dashboard/PopupModal";
import Input from "@/components/ui/input";
import Button from "@/components/ui/button";
import Textarea from "@/components/ui/textarea";
import handleAlert from "@/helpers/handleAlert";
import getApiErrorMessage from "@/helpers/getApiErrorMessage";
import {
  useCreateDonationMutation,
  useUpdateDonationMutation,
} from "@/redux/feature/donationApi";
import { useUpdateAdminDonationMutation } from "@/redux/feature/admin/adminDonationApi";
import useCurrentUserContext from "@/hooks/useCurrentStoreContext";
import {
  CreateDonationReq,
  UpdateDonationReq,
} from "@/types/bloodDonation.types";
import { ImageAsset } from "@/types/index.types";
import { deleteCloudinaryImage } from "@/helpers/cloudinary/deleteCloudinaryImage";
import generateImgURL from "@/helpers/cloudinary/generateImgURL";

type Props = {
  donation?: UpdateDonationReq | null;
  open: boolean;
  setOpen: (open: boolean) => void;
};

const CreateDonationForm = ({ donation, open, setOpen }: Props) => {
  const { isAdmin } = useCurrentUserContext();

  const [createDonation, { isLoading: loadingCreate }] =
    useCreateDonationMutation();

  const [updateDonation, { isLoading: userLoading }] =
    useUpdateDonationMutation();

  const [updateAdminDonation, { isLoading: adminLoading }] =
    useUpdateAdminDonationMutation();

  const [prevUrls, setPrevUrls] = useState<ImageAsset | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateDonationReq>();

  const isEdit = !!donation;
  const isSubmitting = loadingCreate || userLoading || adminLoading;
  const isBusy = isLoading || isSubmitting;

  // Set initial values
  useEffect(() => {
    if (!open) return;

    if (donation) {
      reset({
        donationDate: donation.donationDate,
        units: donation.units,
        donationCount: donation.donationCount,
        coverImage: donation.coverImage,
        place: donation.place,
        note: donation.note,
      });
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setPrevUrls(donation.coverImage ?? null);
    } else {
      reset({
        donationDate: "",
        units: 1,
        donationCount: 1,
        coverImage: null,
        place: null,
        note: null,
      });
      setPrevUrls(null);
    }
  }, [donation, open, reset]);

  // Upload image
  const uploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const MAX_FILE_SIZE = 1024 * 1024;

    if (file.size > MAX_FILE_SIZE) {
      handleAlert(false, "Image size must be less than 1MB");
      e.target.value = "";
      return;
    }

    try {
      setIsLoading(true);
      const res = await generateImgURL(file);
      if (res.success) {
        setPrevUrls({
          url: res.url!,
          public_id: res.public_id!,
        });
      } else {
        handleAlert(false, res.message);
      }
    } catch (err) {
      handleAlert(false, getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
      e.target.value = "";
    }
  };

  // Remove image from Cloudinary
  const removeImage = async () => {
    if (!prevUrls) return;

    try {
      setIsLoading(true);
      await deleteCloudinaryImage(prevUrls.public_id);
      setPrevUrls(null);
    } catch (err) {
      handleAlert(false, getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  // Submit form
  const onsubmit = async (data: CreateDonationReq) => {
    try {
      const payload = {
        ...data,
        coverImage: prevUrls,
      };
      const res = isEdit
        ? isAdmin
          ? await updateAdminDonation({
              id: donation.id,
              ...payload,
            }).unwrap()
          : await updateDonation({
              id: donation.id,
              ...payload,
            }).unwrap()
        : await createDonation(payload).unwrap();

      if (res.success) {
        reset();
        setPrevUrls(null);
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
          label={isEdit ? "Edit Donation" : "Add New Donation"}
        >
          <form
            onSubmit={handleSubmit(onsubmit)}
            className="grid grid-cols-1 gap-5 md:grid-cols-2"
          >
            {/* Image Upload */}
            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-medium">
                Cover Image
              </label>

              <div className="grid grid-cols-4 gap-2">
                {prevUrls && (
                  <div className="border-border relative aspect-square overflow-hidden rounded-md border">
                    <Image
                      src={prevUrls.url || "/"}
                      alt="Donation cover"
                      width={100}
                      height={100}
                      unoptimized
                      className="h-full w-full object-cover"
                    />

                    {isLoading && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/70">
                        <Loader size={20} className="animate-spin text-white" />
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={removeImage}
                      disabled={isLoading}
                      className="absolute top-1 right-1 h-fit w-fit cursor-pointer rounded-full bg-black/60 p-1 text-white disabled:cursor-not-allowed"
                    >
                      <X size={12} />
                    </button>
                  </div>
                )}

                {!prevUrls && (
                  <label
                    htmlFor="donation-image"
                    className="border-border flex aspect-square cursor-pointer items-center justify-center rounded-md border-2 border-dashed"
                  >
                    {isLoading ? (
                      <Loader
                        size={20}
                        className="text-muted-foreground animate-spin"
                      />
                    ) : (
                      <Plus className="text-muted-foreground" size={18} />
                    )}
                  </label>
                )}

                <input
                  onChange={uploadImage}
                  type="file"
                  name="file"
                  id="donation-image"
                  accept="image/*"
                  disabled={isBusy}
                  className="hidden"
                />
              </div>
            </div>
            <Input
              label="Donation Date *"
              type="date"
              {...register("donationDate", {
                required: "Donation date is required",
              })}
              error={errors.donationDate}
            />

            <Input
              label="Units *"
              type="number"
              {...register("units", {
                required: "Units are required",
                valueAsNumber: true,
                min: {
                  value: 1,
                  message: "Minimum 1 unit required",
                },
              })}
              error={errors.units}
            />

            <Input
              label="Donation Count *"
              type="number"
              {...register("donationCount", {
                required: "Donation count is required",
                valueAsNumber: true,
                min: {
                  value: 1,
                  message: "Minimum 1 required",
                },
              })}
              error={errors.donationCount}
            />

            <Input
              label="Place"
              placeholder="Enter donation place"
              {...register("place")}
              error={errors.place}
            />

            <div className="md:col-span-2">
              <Textarea
                label="Note"
                placeholder="Enter donation details"
                {...register("note")}
                error={errors.note}
              />
            </div>

            <div className="md:col-span-2">
              <Button
                loading={isBusy}
                disabled={isBusy}
                type="submit"
                className="w-full"
              >
                {isEdit ? "Update Donation" : "Save Donation"}
              </Button>
            </div>
          </form>
        </PopupModal>
      )}
    </>
  );
};

export default CreateDonationForm;
