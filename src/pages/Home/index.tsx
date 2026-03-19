import "./index.scss";
import type { cardItemType } from "@/type";
import MyCard from "@/components/MyCard";

function Home() {
    const homeCardItems: cardItemType[] = [
        {
            key: 0,
            column: "left",
            data: {
                title: null,
                content: "Content of card 0",
                style: {
                    height: 200
                },
                meta: {
                    title: "Meta Title",
                    description: "Meta Description",
                    avatar: <img src="https://joeschmoe.io/api/v1/random" alt="avatar" style={{ width: 40, height: 40, borderRadius: "50%" }} />,
                    style: { marginBottom: 5 }
                }
            }
        },
        {
            key: 1,
            column: "center",
            data: {
                title: <>
                    <div style={{ display: "flex", alignItems: "center" }}>
                        <img src="https://joeschmoe.io/api/v1/random" alt="avatar" style={{ width: 30, height: 30, borderRadius: "50%", marginRight: 8 }} />
                        <span>Card 1</span>
                    </div>
                </>,
                content: "Content of card 1",
                style: {
                    height: "100%",
                    minHeight: "50vh"
                },
                size: "midium"
            }
        },
        {
            key: 2,
            column: "left",
            data: {
                title: "Card 2",
                content: "Content of card 2",
                style: { height: 200 }
            }
        },
        {
            key: 3,
            column: "right",
            data: {
                title: "Card 3",
                content: "Content of card 3",
                style: { height: 200 }
            }
        },
        {
            key: 4,
            column: "right",
            data: {
                title: "Card 4",
                content: "Content of card 4",
                style: { height: 200 }
            }
        },
    ];

    const columns: Array<string> = ["left", "center", "right"];

    return (<>
        <div className="home-masonry">
            {columns.map((column) => (
                <div
                    key={column}
                    className={`home-column ${column === "center" ? "home-column-center" : "home-column-side"}`}
                >
                    {homeCardItems
                        .filter((item) => item.column === column)
                        .map((item) => (
                            <MyCard key={item.key} {...item.data} />
                        ))}
                </div>
            ))}
        </div>
    </>)
}

export default Home;