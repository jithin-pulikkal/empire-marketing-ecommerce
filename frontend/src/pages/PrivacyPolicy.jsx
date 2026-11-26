import React from "react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";

const PrivacyPolicy = () => {
    return (
        <div className="h-auto flex flex-col bg-[#F7F7F7] ">
            <div className="sticky top-0 z-50">
                <Navbar />
            </div>
            <div className="w-full lg:px-[7%] px-[2%] py-12 flex flex-col lg:gap-12 gap-8">
                <span className="lg:text-2xl text-xl font-[600] font-display underline">Privacy Policy</span>
                <p className="text-sm lg:text-base font-display text-gray-700 leading-relaxed">
                    At Empire Marketing, we are committed to protecting the privacy and security of our customers' personal
                    information. This Privacy Policy outlines the types of personal information we collect, how we use it,
                    and the measures we take to safeguard it.
                </p>

                <h2 className="text-xl lg:text-2xl font-semibold">Information We Collect</h2>
                <p>
                    We may collect personal information from you when you visit our website, make a purchase, or interact
                    with us through other channels. This information may include your name, email address, shipping address,
                    phone number, payment details, and any other information you provide to us.
                </p>

                <h2 className="text-xl lg:text-2xl font-semibold">How We Use Your Information</h2>
                <p>
                    We use the personal information we collect for various purposes, including processing your orders,
                    providing customer support, improving our products and services, and communicating with you about
                    promotions and special offers. We may also use your information to comply with legal obligations and
                    prevent fraud.
                </p>

                <h2 className="text-xl lg:text-2xl font-semibold">Information Sharing</h2>
                <p>
                    We do not sell, trade, or otherwise transfer your personal information to third parties without your
                    consent, except as required by law or as necessary to fulfill your orders (e.g., sharing your shipping
                    information with our delivery partners).
                </p>

                <h2 className="text-xl lg:text-2xl font-semibold">Security Measures</h2>
                <p>
                    We take reasonable measures to protect the confidentiality and security of your personal information.
                    This includes implementing appropriate technical and organizational measures to prevent unauthorized
                    access, disclosure, alteration, or destruction of your information.
                </p>

                <h2 className="text-xl lg:text-2xl font-semibold">Changes to this Privacy Policy</h2>
                <p>
                    We reserve the right to update or modify this Privacy Policy at any time. Any changes will be reflected
                    on this page, and we encourage you to review this Privacy Policy periodically for any updates.
                </p>

                <h2 className="text-xl lg:text-2xl font-semibold">Contact Us</h2>
                <p>
                    If you have any questions or concerns about this Privacy Policy or our privacy practices, please contact
                    us at empiremarketing.kerala@gmail.com.
                </p>

                <p className="text-sm lg:text-base font-display text-gray-700 leading-relaxed">
                    Last updated: [00/MAR/2025]
                </p>
            </div>
            <div className="mt-7">
                <Footer />
            </div>
        </div>
    );
};

export default PrivacyPolicy;
