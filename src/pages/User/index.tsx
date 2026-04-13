import { useParams } from "react-router-dom";
import "./index.scss";
import { getUserInfo } from "@/utils/modules/user";
import useUserSpace from "@/hooks/useUserSapce";
import { message } from "antd";
import { useState, useEffect } from "react";
import type { userInfoType } from "@/type";

function User() {

    const { id } = useParams();
    const { userId, userInfo } = getUserInfo();
    const { fetchUserSpaceInfo } = useUserSpace();

    const [nowUserInfo, setNowUserInfo] = useState<userInfoType>(userInfo);

    useEffect(() => {
        if (id != userId) {
            fetchUserSpaceInfo(id!).then((data) => {
                setNowUserInfo(data);
            }).catch((error) => {
                message.error(error instanceof Error ? error.message : "获取用户信息失败");
            });
        }
    }, [id]);


    return (<>
        <div>{nowUserInfo?.nickname || nowUserInfo?.username}的个人空间</div>
    </>)
}

export default User;