import UserAvatar from "@/components/shared/UserAvatar";
import { useGetMeQuery } from "@/redux/feature/authApi";

export default function UserInfo() {
  const { data } = useGetMeQuery();
  const user = data?.data;
  return (
    <div className="flex items-center gap-3">
      <UserAvatar name={user?.name ?? ""} size={46} avatar={user?.avatar} />

      <div className="min-w-0 flex-1">
        <h4 className="line-clamp-1">{user?.name ?? ""}</h4>
        <p className="p12 mt-0 line-clamp-1">{user?.email ?? ""}</p>
      </div>
    </div>
  );
}
