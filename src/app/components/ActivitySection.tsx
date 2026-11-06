import { getActivity } from "../lib/activity";
import ActivityBoard from "./ActivityBoard";

// Server component: fetches GitHub + LeetCode data (cached hourly) and hands it to the client board.
export default async function ActivitySection() {
  const data = await getActivity();
  return <ActivityBoard data={data} />;
}
