import { useParams } from "react-router-dom";
import "./index.scss";

function User() {

    const { id } = useParams();

    return (<>
        <div>{id}的个人空间</div>
    </>)
}

export default User;