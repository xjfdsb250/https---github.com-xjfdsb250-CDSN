import { getInfoByIdApi } from "@/apis/user";

const useUserSpace = () => {
    const fetchUserSpaceInfo = async (userId: string) => {
        const res = await getInfoByIdApi(userId);
        if (res.code === 200) {
            return res.data;
        } else {
            throw new Error(res.message || "获取用户信息失败");
        }
    }

    return {
        fetchUserSpaceInfo
    }
}

export default useUserSpace;