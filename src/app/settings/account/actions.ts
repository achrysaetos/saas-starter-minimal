"use server";

import { isClerkAPIResponseError } from "@clerk/nextjs/errors";
import { auth, clerkClient, reverificationError } from "@clerk/nextjs/server";

import { deleteAccountData } from "@/lib/account";

export async function deleteAccountAction() {
  const { userId, has } = await auth.protect();
  if (!has({ reverification: "strict" })) return reverificationError("strict");

  await deleteAccountData(userId);
  try {
    await (await clerkClient()).users.deleteUser(userId);
  } catch (error) {
    if (!(isClerkAPIResponseError(error) && error.status === 404)) throw error;
  }
  return { deleted: true };
}
