"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  CalendarDays,
  LogIn,
  Megaphone,
  MessageCircle,
  Star,
} from "lucide-react";
import { useGetMeQuery } from "@/redux/feature/authApi";
import { useGetCampaignBySlugQuery } from "@/redux/feature/campaignApi";
import Breadcrumb from "@/components/shared/Breadcrumb";
import ShareMenu from "@/components/shared/ShareMenu";
import Loading from "@/components/shared/Loading";
import EmptyState from "@/components/shared/EmptyState";
import Button from "@/components/ui/button";
import formatDate from "@/helpers/formatDate";

const PageContent = () => {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;

  const [imageFailed, setImageFailed] = useState(false);
  const { data: me, isLoading: meLoading } = useGetMeQuery();
  const isLoggedIn = Boolean(me?.data);

  const { data, isLoading, isError } = useGetCampaignBySlugQuery({ slug });
  const campaign = data?.data?.campaign;

  if (isLoading) {
    return (
      <section className="app-container pt-22 md:pt-25">
        <Loading />
      </section>
    );
  }
  if (isError || !campaign) {
    return (
      <EmptyState
        title="Campaign not found"
        description="This campaign may have been removed or the link is wrong."
        actionLabel="Back to Campaigns"
        actionHref="/campaigns"
      />
    );
  }

  const showImage = Boolean(campaign.image?.url) && !imageFailed;
  const handleMessage = () => {
    if (!isLoggedIn) {
      router.push("/login");
      return;
    }
    // TODO:
    console.log(campaign.authorId);
  };

  return (
    <section className="app-container pt-22 md:pt-25">
      {/* breadcrumb */}
      <Breadcrumb
        items={[
          { label: "Campaigns", href: "/campaigns" },
          { label: campaign.title },
        ]}
      />

      {/* cover */}
      <div className="bg-secondary-bg relative h-52 w-full overflow-hidden rounded-2xl md:h-80">
        {showImage ? (
          <Image
            src={campaign?.image?.url ?? ""}
            alt={campaign.title}
            fill
            priority
            sizes="(min-width: 1280px) 1200px, 100vw"
            className="object-cover"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="text-border-hover flex h-full items-center justify-center">
            <Megaphone size={48} />
          </div>
        )}
      </div>

      {/* content message */}
      <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-[1.5fr_1fr] lg:gap-0">
        {/* left */}
        <div className="lg:pr-8">
          <div className="flex flex-wrap items-center gap-3">
            {campaign.isFeatured && (
              <span className="bg-primary text-btn-primary-text flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-medium">
                <Star size={13} />
                Featured
              </span>
            )}
            <span className="p12 flex items-center gap-1.5">
              <CalendarDays size={14} className="shrink-0" />
              {formatDate(campaign.createdAt)}
            </span>
          </div>
          <h3 className="mt-3">{campaign.title}</h3>
          <p className="p15 mt-4 whitespace-pre-line">{campaign.content}</p>
        </div>

        {/* right */}
        <aside className="border-border lg:sticky lg:top-24 lg:self-start lg:border-l lg:pl-8">
          <p className="text-accent p12 uppercase">Organizer</p>
          <h4 className="mt-2 leading-snug">
            Have a question about this campaign?
          </h4>

          {campaign.authorId && (
            <ul className="divide-border border-border mt-4 divide-y border-y">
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
                      <p className="p12">Chat with the organizer</p>
                    </div>
                  </div>
                  {!meLoading && (
                    <span className="text-accent text-sm font-medium">
                      {isLoggedIn ? "Open" : "Log in"}
                    </span>
                  )}
                </button>
              </li>
            </ul>
          )}

          {campaign.authorId && !meLoading && !isLoggedIn && (
            <>
              <Link href="/login" className="mt-4 block">
                <Button className="w-full">
                  <LogIn size={17} className="text-current" /> Log in to Message
                </Button>
              </Link>
              <p className="p12 mt-2">
                Log in to send a message to the organizer.
              </p>
            </>
          )}

          <div className="mt-4 flex justify-end">
            <ShareMenu title={campaign.title} />
          </div>
        </aside>
      </div>
    </section>
  );
};

export default PageContent;
