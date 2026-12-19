"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  Building2,
  LogIn,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { useGetMeQuery } from "@/redux/feature/authApi";
import { useGetBloodRequestByIdQuery } from "@/redux/feature/bloodRequestApi";
import Breadcrumb from "@/components/shared/Breadcrumb";
import ShareMenu from "@/components/shared/ShareMenu";
import UserAvatar from "@/components/shared/UserAvatar";
import Button from "@/components/ui/button";
import formatDate, { getDaysSince } from "@/helpers/formatDate";

import {
  BLOOD_GROUP_LABEL,
  BloodGroup,
  RequestStatus,
} from "@/types/index.types";
import Loading from "@/components/shared/Loading";
import EmptyState from "@/components/shared/EmptyState";
import RequestStatusBadge from "@/components/shared/dashboard/RequestStatusBadge";

const PageContent = () => {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data: me, isLoading: meLoading } = useGetMeQuery();
  const isLoggedIn = Boolean(me?.data);

  const { data, isLoading, isError } = useGetBloodRequestByIdQuery({ id });
  const request = data?.data?.request;

  if (isLoading) {
    return (
      <section className="app-container pt-22 md:pt-25">
        <Loading />
      </section>
    );
  }

  if (isError || !request) {
    return (
      <EmptyState
        title="Request not found"
        description="This request may have been removed or the link is wrong."
        actionLabel="  Back to Blood Requests"
        actionHref="/blood-requests"
      />
    );
  }

  const bloodLabel = BLOOD_GROUP_LABEL[request.bloodGroup as BloodGroup];
  const requester = request.requester;
  const requesterFirstName =
    requester?.name?.trim().split(/\s+/)[0] ?? "the requester";
  const neededLabel = getDaysSince(request.neededDate);
  const isUrgentDate = true;
  const statusKey = String(request.status ?? "completed");

  const handleMessage = () => {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    // TODO:
    console.log(requester?.id);
  };

  return (
    <section className="app-container pt-22 md:pt-25">
      {/* breadcrumb */}
      <Breadcrumb
        items={[
          { label: "Blood Requests", href: "/blood-requests" },
          { label: request.patientName },
        ]}
      />

      {/* header */}
      <div className="border-border flex items-center justify-between gap-4 border-b pb-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <RequestStatusBadge
              label={request.urgency}
              variant={request.urgency}
            />

            {statusKey && (
              <RequestStatusBadge
                label={statusKey}
                variant={statusKey as RequestStatus}
              />
            )}
          </div>

          <h3 className="mt-3">{request.patientName}</h3>

          <p className="p12 mt-2 flex items-center gap-1.5">
            <Building2 size={14} className="shrink-0" />
            <span>
              {request.hospitalName} · {request.district}
            </span>
          </p>
        </div>

        <span className="border-primary text-primary hidden size-15 shrink-0 items-center justify-center rounded-full border-2 text-lg font-bold md:flex">
          {bloodLabel}
        </span>
      </div>

      {/* details + contact  */}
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
              <dt className="text-text-muted">Units needed</dt>
              <dd className="text-text-primary font-medium">
                {request.unitsNeeded}{" "}
                {Number(request.unitsNeeded) === 1 ? "bag" : "bags"}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-3">
              <dt className="text-text-muted">Needed by</dt>
              <dd className="text-text-primary text-right font-medium">
                {request.neededDate
                  ? formatDate(request.neededDate)
                  : "Not specified"}
                {neededLabel && (
                  <span
                    className={`font-normal ${
                      isUrgentDate ? "text-error" : "text-text-muted"
                    }`}
                  >
                    {" "}
                    · {neededLabel}
                  </span>
                )}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-3">
              <dt className="text-text-muted">Location</dt>
              <dd className="text-text-primary font-medium">
                {request.district} · {request.division}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-3">
              <dt className="text-text-muted">Posted</dt>
              <dd className="text-text-primary font-medium">
                {formatDate(request.createdAt)}
              </dd>
            </div>
          </dl>

          {request.details && (
            <div className="mt-8">
              <h4>About this request</h4>
              <p className="p15 mt-2">{request.details}</p>
            </div>
          )}
        </div>

        {/* right */}
        <aside className="border-border order-first lg:sticky lg:top-24 lg:order-0 lg:self-start lg:border-l lg:pl-8">
          <p className="text-accent p12 uppercase">Contact</p>
          <h4 className="mt-2 leading-snug">
            Can you donate {bloodLabel} blood? Reach out directly.
          </h4>

          <ul className="divide-border border-border mt-4 divide-y border-y">
            {request.contactPhone && (
              <li>
                <a
                  className="flex items-center justify-between gap-3 py-3.5"
                  href={`tel:${request.contactPhone}`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-[10px]">
                      <Phone size={18} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-text-primary text-sm font-medium">
                        {request.contactPhone}
                      </p>
                      <p className="p12">Contact phone</p>
                    </div>
                  </div>

                  <span className="text-text-primary text-sm font-medium">
                    Call
                  </span>
                </a>
              </li>
            )}

            {requester && (
              <li>
                <button
                  type="button"
                  onClick={handleMessage}
                  className="flex w-full cursor-pointer items-center justify-between gap-3 py-3.5 text-left"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-[10px]">
                      <MessageCircle size={18} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-text-primary text-sm font-medium">
                        Message
                      </p>
                      <p className="p12">Chat with {requesterFirstName}</p>
                    </div>
                  </div>

                  {!meLoading && (
                    <span className="text-accent text-sm font-medium">
                      {isLoggedIn ? "Open" : "Log in"}
                    </span>
                  )}
                </button>
              </li>
            )}
          </ul>

          {!meLoading && !isLoggedIn && (
            <>
              <Link href="/login" className="mt-4 block">
                <Button className="w-full">
                  <LogIn size={17} className="text-current" /> Log in to Message
                </Button>
              </Link>
              <p className="p12 mt-2">
                Calling is open to everyone. Log in only to send a message.
              </p>
            </>
          )}

          {/* requester */}
          {requester && (
            <div className="border-border mt-6 border-t pt-5">
              <p className="text-accent p12 uppercase">Requester</p>

              <div className="mt-3 flex items-center gap-3">
                <UserAvatar
                  name={requester.name}
                  avatar={requester.avatar}
                  size={44}
                />

                <div className="min-w-0 flex-1">
                  <h4 className="line-clamp-1">{requester.name}</h4>
                  <p className="p12 mt-0.5 line-clamp-1">
                    Posted on {formatDate(request.createdAt)}
                  </p>
                </div>

                <Link
                  href={`/donors/${requester.id}`}
                  className="text-accent shrink-0 text-sm font-medium"
                >
                  View Profile
                </Link>
              </div>

              {requester.phone && (
                <a
                  href={`tel:${requester.phone}`}
                  className="border-border mt-3 flex items-center justify-between gap-3 border-y py-3.5"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="bg-primary/10 text-primary flex size-9 shrink-0 items-center justify-center rounded-[10px]">
                      <Phone size={18} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-text-primary text-sm font-medium">
                        {requester.phone}
                      </p>
                      <p className="p12">Requester phone</p>
                    </div>
                  </div>

                  <span className="text-text-primary text-sm font-medium">
                    Call
                  </span>
                </a>
              )}
            </div>
          )}
          <div className="mt-4 flex justify-end">
            <ShareMenu title={request.patientName} />
          </div>

          <p className="p12 border-border mt-6 flex items-start gap-2 border-t pt-4">
            <ShieldCheck size={16} className="text-primary mt-0.5 shrink-0" />
            Meet at a hospital or blood bank, never at a private address.
            Nobojagoron never charges for donors, so report anyone who asks for
            payment.
          </p>
        </aside>
      </div>
    </section>
  );
};

export default PageContent;
