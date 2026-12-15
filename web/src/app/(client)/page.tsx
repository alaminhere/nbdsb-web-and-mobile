import DonorCTA from "@/components/client/HomeDonorCTA";
import Hero from "@/components/client/HomeHero";
import HomeRequest from "@/components/client/HomeRequest";
import HowItWorks from "@/components/client/HomeHowItWorks";
import TrustFeatures from "@/components/client/HomeTrustFeatures";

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
