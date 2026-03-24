import "./Loading.scss";

export default function Loading() {
    return (<>
        <div className="loading-container" role="status" aria-live="polite" aria-label="页面加载中">
            <div className="loading-orbit" aria-hidden="true">
                <div className="loading-core">✨</div>
                <div className="loading-rocket">
                    <span className="loading-rocket-icon">🚀</span>
                </div>
                <span className="loading-dot loading-dot-1" />
                <span className="loading-dot loading-dot-2" />
                <span className="loading-dot loading-dot-3" />
            </div>
            <p className="loading-text">正在跃迁到下一站...</p>
        </div>
    </>
    );
}