import React from "react";
import HeroSection from "@/components/landing/HeroSection";
import HomeNavbar from "@/components/landing/HomeNavbar";
import ServicesSection from "@/components/landing/ServicesSection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import PricingSection from "@/components/landing/PricingSection";
import FooterSection from "@/components/landing/FooterSection";

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-950">
      <HomeNavbar />
      <HeroSection />
      <ServicesSection />
      <HowItWorksSection />
      <PricingSection />
      <FooterSection />
    </div>
  );
}