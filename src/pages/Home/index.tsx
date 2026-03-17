import "./index.scss";
import type { cardItemType } from "@/type";
import MyCard from "@/components/MyCard";

function Home() {
    const items: cardItemType[] = [
        {
            key: 0,
            column: 0,
            data: {
                title: "Card 0",
                content: "Content of card 0",
                style: {
                    height: 200
                }
            }
        },
        {
            key: 1,
            column: 1,
            data: {
                title: "Card 1",
                content: "Content of card 1",
                style: {
                    height: "100%",
                    minHeight: "50vh"
                },
                size: "midium",
                meta: {
                    title: "Meta Title",
                    description: "Meta Description",
                    avatar: <img src="https://joeschmoe.io/api/v1/random" alt="avatar" style={{ width: 40, height: 40, borderRadius: "50%" }} />
                }
            }
        },
        {
            key: 2,
            column: 2,
            data: {
                title: "Card 2",
                content: "Content of card 2",
                style: { height: 200 }
            }
        },
        {
            key: 3,
            column: 0,
            data: {
                title: "Card 3",
                content: "Content of card 3",
                style: { height: 200 }
            }
        },
        {
            key: 4,
            column: 2,
            data: {
                title: "Card 4",
                content: "Content of card 4",
                style: { height: 200 }
            }
        },
    ];

    const columns: Array<number> = [0, 1, 2];

    return (<>
        <div className="home-masonry">
            {columns.map((column) => (
                <div
                    key={column}
                    className={`home-column ${column === 1 ? "home-column-center" : "home-column-side"}`}
                >
                    {items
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