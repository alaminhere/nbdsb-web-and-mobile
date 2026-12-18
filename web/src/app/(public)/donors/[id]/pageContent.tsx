"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { LogIn, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { useGetDonorByIdQuery } from "@/redux/feature/donorApi";
import UserAvatar from "@/components/shared/UserAvatar";
import Button from "@/components/ui/button";
import RequestCard from "@/components/shared/RequestCard";
import DonationCard from "@/components/shared/DonationCard";
import ShareMenu from "@/components/shared/ShareMenu";
import formatDate, { getDaysSince } from "@/helpers/formatDate";
import { BLOOD_GROUP_LABEL, BloodGroup } from "@/types/index.types";
import Loading from "@/components/shared/Loading";
import { useGetUserBloodRequestsQuery } from "@/redux/feature/bloodRequestApi";
import { useGetMeQuery } from "@/redux/feature/authApi";
import { useGetDonationsByUserIdQuery } from "@/redux/feature/donationApi";
import Breadcrumb from "@/components/shared/Breadcrumb";
import EmptyState from "@/components/shared/EmptyState";

const PageContent = () => {
  const params = useParams();
  const id = params.id as string;

  const { data: me, isLoading: meLoading } = useGetMeQuery();
  const isLoggedIn = Boolean(me?.data);

  const { data: donorData, isLoading, isError } = useGetDonorByIdQuery(id);
  const { data: bloodReqData, isLoading: bloodReqLoading } =
    useGetUserBloodRequestsQuery({ userId: id, limit: 3, page: 1 });
  const { data: bloodDonationData, isLoading: bloodDonationLoading } =
    useGetDonationsByUserIdQuery({ userId: id, limit: 3, page: 1 });

  const donor = donorData?.data?.donor;

  if (isLoading) {
    return (
      <section className="app-container">
        <Loading />
      </section>
    );
  }

  if (isError || !donor) {
    return (
      <EmptyState
        title="Donor not found"
        description="This donor may have been removed or the link is wrong."
        actionLabel="Back to Find Donors"
        actionHref="/donors"
      />
    );
  }

  const bloodLabel = BLOOD_GROUP_LABEL[donor.bloodGroup as BloodGroup];
  const firstName = donor.name?.trim().split(/\s+/)[0] ?? "this donor";
  const days = getDaysSince(donor.lastDonationDate);
  const phone = donor.phone;
  const handleSendMessage = (userId: string) => {
    console.log(userId);
  };
  const bloodRequests = bloodReqData?.data?.requests ?? [];
  const bloodDonations = bloodDonationData?.data?.donations ?? [];

  return (
    <section className="app-container pt-22 md:pt-25">
      {/* breadcrumb */}
      <Breadcrumb
        items={[
          { label: "Find Donors", href: "/donors" },
          { label: donor.name },
        ]}
      />
      {/* header */}
      <div className="border-border flex items-center justify-between gap-4 border-b pb-6">
        <div className="flex min-w-0 items-center gap-4">
          <UserAvatar name={donor.name} avatar={donor.avatar} size={72} />

          <div className="min-w-0">
            <h3>{donor.name}</h3>
            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium ${
                  donor.isAvailable
                    ? "bg-success-bg text-success"
                    : "bg-warning-bg text-warning"
                }`}
              >
                <span className="size-1.5 rounded-full bg-current" />
                {donor.isAvailable ? "Available now" : "Unavailable"}
              </span>

              <span className="p12 flex items-center gap-1">
                <MapPin size={14} />
                {donor.district} · {donor.division} · Member since{" "}
                {formatDate(donor.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <span className="border-primary text-primary hidden size-15 shrink-0 items-center justify-center rounded-full border-2 text-lg font-bold md:flex">
          {bloodLabel}
        </span>
      </div>

      {/* details + contact (50/50) */}
      <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-0">
        {/* left */}
        <div className="lg:pr-8">
          <h4>Details</h4>

          <dl className="divide-border border-border mt-2 divide-y border-y text-sm">
            <div className="flex items-center justify-between gap-3 py-3">
              <dt className="text-text-muted">Blood group</dt>
              <dd className="text-error font-bold">{bloodLabel}</dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-3">
              <dt className="text-text-muted">Donations</dt>
              <dd className="text-text-primary font-medium">
                {donor.donationCount}{" "}
                {Number(donor.donationCount) === 1 ? "time" : "times"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-3">
              <dt className="text-text-muted">Last donation</dt>
              <dd className="text-text-primary text-right font-medium">
                {donor.lastDonationDate
                  ? formatDate(donor.lastDonationDate)
                  : "Not yet"}
                {days !== null && (
                  <span className="text-text-muted font-normal">
                    {" "}
                    · {days} days ago
                  </span>
                )}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-3">
              <dt className="text-text-muted">Gender</dt>
              <dd className="text-text-primary font-medium capitalize">
                {donor.gender}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-3">
              <dt className="text-text-muted">Member since</dt>
              <dd className="text-text-primary font-medium">
                {formatDate(donor.createdAt)}
              </dd>
            </div>
          </dl>

          {donor.about && (
            <div className="mt-8">
              <h4>About</h4>
              <p className="p15 mt-2">{donor.about}</p>
            </div>
          )}
        </div>

        {/* right: contact */}
        <aside className="border-border order-first lg:sticky lg:top-24 lg:order-0 lg:self-start lg:border-l lg:pl-8">
          <p className="text-accent p12 uppercase">Contact this donor</p>
          <h4 className="mt-2 leading-snug">
            Need {bloodLabel} blood? Reach {firstName} directly.
          </h4>

          <ul className="divide-border border-border mt-4 divide-y border-y">
            {phone && (
              <li>
                <a
                  className="flex items-center justify-between gap-3 py-3.5"
                  href={`tel:${phone}`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-[10px]">
                      <Phone size={18} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-text-primary text-sm font-medium">
                        {phone}
                      </p>
                      <p className="p12">Phone</p>
                    </div>
                  </div>

                  <div className="text-text-primary text-sm font-medium">
                    Call
                  </div>
                </a>
              </li>
            )}

            <li
              className="flex cursor-pointer items-center justify-between gap-3 py-3.5"
              onClick={() => handleSendMessage(id)}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-[10px]">
                  <MessageCircle size={18} />
                </span>
                <div className="min-w-0">
                  <p className="text-text-primary text-sm font-medium">
                    Message
                  </p>
                  <p className="p12">Chat directly with {firstName}</p>
                </div>
              </div>

              {!meLoading && (
                <div className="text-accent text-sm font-medium">
                  {isLoggedIn ? "Open" : "Log in"}
                </div>
              )}
            </li>
          </ul>

          {!meLoading && !isLoggedIn && (
            <Link href="/login" className="mt-4 block">
              <Button className="w-full">
                <LogIn size={17} className="text-current" /> Log in to Contact
              </Button>
            </Link>
          )}

          <div className="mt-4 flex items-center justify-between gap-3">
            <p className="p12">
              {!meLoading && !isLoggedIn ? "Log in to message this donor." : ""}
            </p>
            <ShareMenu title={donor.name} />
          </div>

          <p className="p12 border-border mt-6 flex items-start gap-2 border-t pt-4">
            <ShieldCheck size={16} className="text-primary mt-0.5 shrink-0" />
            Meet at a hospital or blood bank, never at a private address.
            Nobojagoron never charges for donors, so report anyone who asks for
            payment.
          </p>
        </aside>
      </div>

      {/* blood requests */}
      <div className="border-border mt-10 border-t pt-7">
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h3>Blood requests</h3>
          {bloodRequests.length > 0 && (
            <p className="p12">Latest {bloodRequests.length}</p>
          )}
        </div>

        {bloodReqLoading ? (
          <p className="p14">Loading...</p>
        ) : bloodRequests.length ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {bloodRequests.map((request) => (
              <RequestCard key={request.id} {...request} />
            ))}
          </div>
        ) : (
          <p>No blood requests yet.</p>
        )}
      </div>

      {/* blood donations */}
      <div className="border-border mt-10 border-t pt-7">
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h3>Blood donations</h3>
          {bloodDonations.length > 0 && (
            <p className="p12">Latest {bloodDonations.length}</p>
          )}
        </div>

        {bloodDonationLoading ? (
          <p className="p14">Loading...</p>
        ) : bloodDonations.length ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {bloodDonations.map((donation) => (
              <DonationCard key={donation.id} {...donation} />
            ))}
          </div>
        ) : (
          <p>No blood donations yet.</p>
        )}
      </div>
    </section>
  );
};

export default PageContent;
