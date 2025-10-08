import { useRef } from "react"
import Header from "./HomePage/Header"
import HeroSection from "./HomePage/HeroSection"
import CategorySection from "./HomePage/CategorySection"
import Footer from "./HomePage/Footer"


function Home(){
    const categorySectionRef = useRef(null);

    const scrollToCategories = () => {
        categorySectionRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    };

    return(
        <div>
            <Header zIndex={20}/>
            <HeroSection onShopNowClick={scrollToCategories}/>
            <div ref={categorySectionRef}>
                <CategorySection/>
            </div>
            <Footer/>
        </div>

    )
}

export default Home