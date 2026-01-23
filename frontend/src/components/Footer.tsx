import {Linkedin, Instagram, Copyright } from "lucide-react";
import logo from "../assets/green logo erasebg-transformed.png";

type userRole = "user" | "communityadmin" | "sponsor";
interface FooterProps {
    role: userRole;
}

const Footer : React.FC <FooterProps>= ({role}) => {
    return (
        <footer className="bg-[#04445F] text-white py-10">
            <div className="container mx-auto flex flex-col md:flex-row justify-between items-start md:items-center px-20 mt-10 gap-20">
                {/*Left side */}
                <div className="flex flex-col gap-3 max-w-sm">
                    {/*Logo section */}
                    <div className="flex items-center gap-2">
                        <img
                            src= {logo}
                            alt="Linkara Logo"
                            className="h-[150px] w-auto">
                        </img>
                    </div>
                    <p className="text-gray-200 text-sm">Connect. Collaborate. Create Impact</p>
                </div>
                {/*Right side */}
                <div className="flex flex-col md:flex-row px-6 md:px-12 gap-20">
                    {/*Navigation Links */}
                    <div className="flex flex-col gap-2">
                        <h4 className="text-sm font-semibold text-white mb-5">Pages</h4>
                        <a href="/" className="text-gray-400 hover:text-white transition-colors">Home</a>
                        <a href="/about" className="text-gray-400 hover:text-white transition-colors">About</a>
                        <a href="/events" className="text-gray-400 hover:text-white transition-colors">Events</a>
                        <a href="/contact" className="text-gray-400 hover:text-white transition-colors">Contact</a>
                    </div>
                    <div className="flex flex-col gap-2">
                        {role === "user" && (
                            <>
                            <h4 className="text-sm font-semibold text-white mb-5">User</h4>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">Browse Events</a>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">Communities</a>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">Registrations</a>
                            </>
                        )}
                        {role === "communityadmin" && (
                            <>
                            <h4 className="text-sm font-semibold text-white mb-5">Admin</h4>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">Create Event</a>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">Manage Events</a>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">Volunteer Requests</a>
                            </>
                        )}
                        {role === "sponsor" && (
                            <>
                            <h4 className="text-sm font-semibold text-white mb-5">Sponsor</h4>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">Sponsorships</a>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">Stats</a>
                            <a href="#" className="text-gray-400 hover:text-white transition-colors">Reports</a>
                            </>
                        )}
                        
                    </div>
                    {/*Social media icons */}
                    <div className="flex flex-col gap-4">
                        <h4 className="text-sm font-semibold text-white mb-5">Follow Us</h4>
                        <a href="#"className="flex items-center gap-3 bg-white/10 px-4 py-2 rounded-full hover:bg-white/20 transition-all text-white w-fit">
                            <Linkedin size={18} /> 
                            <h4 className="text-sm text-center font-semibold text-white ">LinkedIn</h4>
                        </a>
                        <a href="#" className="flex items-center gap-3 bg-white/10 px-4 py-2 rounded-full hover:bg-white/20 transition-all text-white w-fit">
                            <Instagram size={18} />
                            <h4 className="text-sm font-semibold text-white">Instagram</h4>
                        </a>
                    </div>
                </div>
            </div>
            {/*Sub footer*/}
            <div className="container mx-auto px-6 md:px-20 mt-10">
                <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="flex items-center text-gray-200 text-xs mt-4 gap-1"> <Copyright size={15}/> 2026 Linkara All rights reserved </p>
                    <p className="flex items-center text-gray-200 text-xs mt-4 gap-3">
                    <div className="flex gap-6">
                    <a href="#">Privacy Policy</a>
                    <a href="#">Terms of Service</a>
                    <a href="#">Cookie Settings</a>
                    </div>
                    </p>
                </div>

            </div>
        </footer>
    )
};

export default Footer;