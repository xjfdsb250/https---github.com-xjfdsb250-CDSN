import { LOADING_TEXT } from "@/constants";
import "./Loading.scss";

export default function Loading() {
    return (
        <div className="loading-container" role="status" aria-live="polite" aria-label={LOADING_TEXT.ariaLabel}>
            <div className="loading-orbit" aria-hidden="true">
                <div className="loading-core">✨</div>
                <div className="loading-rocket">
                    <span className="loading-rocket-icon">🚀</span>
                </div>
                <span className="loading-dot loading-dot-1" />
                <span className="loading-dot loading-dot-2" />
                <span className="loading-dot loading-dot-3" />
            </div>
            <p className="loading-text">{LOADING_TEXT.statusText}</p>
        </div>
    );
}
