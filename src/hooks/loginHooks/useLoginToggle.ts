import type { AppDispatch, RootState } from "@/store";
import { setLoginMethod } from "@/store/modules/loginMethodStore";
import { useDispatch, useSelector } from "react-redux";

function useLoginToggle() {
    const dispatch = useDispatch<AppDispatch>();
    const { method } = useSelector((state: RootState) => state.loginMethod);

    const toggleLoginMethod = () => {
        const newMethod = method === "password" ? "sms" : "password";
        dispatch(setLoginMethod(newMethod));
    };

    return { method, toggleLoginMethod };
}

export default useLoginToggle;
