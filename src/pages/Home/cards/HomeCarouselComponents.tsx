import { Carousel } from 'antd';
const contentStyle: React.CSSProperties = {
    margin: 0,
    color: '#fff',
    lineHeight: '160px',
    textAlign: 'center',
    background: '#364d79',
};
export function HomeCarouselContent() {
    return (<>
        <Carousel className="home-carousel" adaptiveHeight={true} autoplay={{ dotDuration: true }} arrows>
            <div>
                <h3 style={contentStyle}>1</h3>
            </div>
            <div>
                <h3 style={contentStyle}>2</h3>
            </div>
            <div>
                <h3 style={contentStyle}>3</h3>
            </div>
            <div>
                <h3 style={contentStyle}>4</h3>
            </div>
        </Carousel>
    </>);
}
