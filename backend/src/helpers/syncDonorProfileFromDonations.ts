import { prisma } from '../db/db.js';

export async function syncDonorProfileFromDonation(
  userId: string,
  donation: { donationDate: Date; donationCount: number | null },
): Promise<string | null> {
  const donor = await prisma.donorProfile.findUnique({
    where: { userId },
    select: { id: true, donationCount: true, lastDonationDate: true },
  });
  if (!donor) return null;

  const count = donation.donationCount;
  const biggerCount = count !== null && count > (donor.donationCount ?? 0);
  const newerDate =
    !donor.lastDonationDate || donation.donationDate > donor.lastDonationDate;

  if (!biggerCount && !newerDate) return null;

  await prisma.donorProfile.update({
    where: { userId },
    data: {
      ...(biggerCount && count !== null && { donationCount: count }),
      ...(newerDate && { lastDonationDate: donation.donationDate }),
    },
    select: { id: true },
  });

  return donor.id;
}
