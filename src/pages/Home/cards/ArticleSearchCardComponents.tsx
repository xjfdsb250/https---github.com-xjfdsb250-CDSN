import { HOME_TEXT } from "@/constants";
import useHomeArticleSearch from "@/hooks/useHomeArticleSearch";
import { BulbTwoTone } from "@ant-design/icons";
import { Input } from "antd";

const { Search } = Input;

export function ArticleSearchTitle() {
    return (
        <div className="home-articles-title">
            <BulbTwoTone />
            <span>{HOME_TEXT.articleSearchTitle}</span>
        </div>
    );
}

export function ArticleSearchContent() {
    const {
        text,
        draftKeyword,
        updateDraftKeyword,
        submitKeyword,
    } = useHomeArticleSearch();

    return (
        <div className="home-articles-content">
            <div className="home-articles__toolbar">
                <Search
                    value={draftKeyword}
                    allowClear
                    enterButton={text.articleSearchButton}
                    placeholder={text.articleSearchPlaceholder}
                    onChange={(event) => updateDraftKeyword(event.target.value)}
                    onSearch={(value) => submitKeyword(value)}
                />
                {/* <Button
                    type="link"
                    size="small"
                    disabled={!draftKeyword && !articleSearchKeyword}
                    onClick={clearKeyword}
                >
                    {text.articleSearchResetButton}
                </Button>
                <span>{text.articleSearchHelper}</span> */}
            </div>
        </div>
    );
}
