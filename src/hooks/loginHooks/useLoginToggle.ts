import { useSelector, useDispatch } from "react-redux";
import { setLoginMethod } from "@/store/modules/loginMethodStore";

function useLoginToggle() {
    const dispatch = useDispatch();
    const { method } = useSelector((state: any) => state.loginMethod);
    const toggleLoginMethod = () => {
        const newMethod = method === "password" ? "sms" : "password";
        dispatch(setLoginMethod(newMethod));
    };
    return { method, toggleLoginMethod };
}

export default useLoginToggle;