import { setUserInfo } from "@/store/modules/user";
import { request } from "./request"

const fetchUserInfo = () => {
    return async (dispatch: any) => {
        // const res = await request.post("/user/profile");
        const res = {
            status: 200,
            data: {
                userInfo: {
                    username: "Wt Sama",
                    email: ""
                }
            }
        }
        if (res.status === 200) {
            dispatch(setUserInfo(res.data.userInfo));
        }
    }
}

export default fetchUserInfo;
