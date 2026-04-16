import type { RootState } from "@/store";
import type { cardItemType } from "@/type";
import { homeColumns } from "@/pages/Home/cards";
import { homeCardRegistry } from "@/pages/Home/cards/registry";
import { useSelector } from "react-redux";
import "./index.scss";

function Home() {
    const { items } = useSelector((state: RootState) => state.homeDashboard);

    return (
        <div className="home-masonry">
            {homeColumns.map((column) => (
                <div
                    key={column}
                    className={`home-column ${column === "center" ? "home-column-center" : "home-column-side"}`}
                >
                    {(items as cardItemType[])
                        .filter((item) => item.visible && item.column === column)
                        .sort((firstItem, secondItem) => firstItem.order - secondItem.order)
                        .map((item) => {
                            const CardComponent = homeCardRegistry[item.component];
                            return <CardComponent key={item.id} {...item.props} />;
                        })}
                </div>
            ))}
        </div>
    );
}

export default Home;
