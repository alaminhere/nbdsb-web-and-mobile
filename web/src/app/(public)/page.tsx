import DonorCTA from "@/components/public/HomeDonorCTA";
import Hero from "@/components/public/HomeHero";
import HomeRequest from "@/components/public/HomeRequest";
import HowItWorks from "@/components/public/HomeHowItWorks";
import TrustFeatures from "@/components/public/HomeTrustFeatures";

const Home = () => {
  return (
    <>
      <Hero />
      <TrustFeatures />
      <HomeRequest />
      <HowItWorks />
      <DonorCTA />
    </>
  );
};
export default Home;
