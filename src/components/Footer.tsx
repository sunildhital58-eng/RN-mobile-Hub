import { Link } from "wouter";
import { MapPin, Phone, Mail } from "lucide-react";
import { useGetSettings } from "@workspace/api-client-react";

export default function Footer() {
  const { data: settings } = useGetSettings();

  const siteName = settings?.siteName ?? "RN Mobile Hub";
  const phone1 = settings?.phone1 ?? "+977 9846560903";
  const phone2 = settings?.phone2 ?? "+977 9856046702";
  const email = settings?.email ?? "Rabinpariyar079@gmail.com";
  const location = settings?.location ?? "Narayansthan-8, Besisahar, Lamjung";
  const googleMapsUrl = settings?.googleMapsUrl ?? "";
  const tiktok = settings?.tiktok ?? "@rnmobilehub01";

  const mapsEmbedSrc = googleMapsUrl
    ? googleMapsUrl.replace("/maps?", "/maps/embed?").replace("maps/place", "maps/embed/v1/place").includes("embed")
      ? googleMapsUrl
      : `https://maps.google.com/maps?q=${encodeURIComponent(location)}&output=embed`
    : `https://maps.google.com/maps?q=${encodeURIComponent("Narayansthan-8, Besisahar, Lamjung, Nepal")}&output=embed`;

  return (
    <footer className="bg-[#1a1a2e] text-white">
      {/* Live Location Map Embed */}
      <div className="w-full">
        <div className="max-w-7xl mx-auto px-4 pt-8">
          <div className="flex items-center gap-2 mb-3">
            <MapPin className="w-4 h-4 text-primary" />
            <span className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Live Location</span>
            {googleMapsUrl && (
              <a
                href={googleMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ml-auto text-xs text-primary hover:underline"
                data-testid="link-open-maps"
              >
                Open in Google Maps →
              </a>
            )}
          </div>
          <div className="rounded-xl overflow-hidden border border-white/10 h-52 md:h-64">
            <iframe
              src={mapsEmbedSrc}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="RN Mobile Hub Location"
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Contact */}
        <div>
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Contact Us</h3>
          <div className="flex flex-col gap-3">
            <a
              href={`tel:${phone1.replace(/\s/g, "")}`}
              className="flex items-center gap-3 bg-green-600 px-5 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
              data-testid="link-phone-1"
            >
              <Phone className="w-4 h-4" />
              Call: {phone1}
            </a>
            {phone2 && (
              <a
                href={`tel:${phone2.replace(/\s/g, "")}`}
                className="flex items-center gap-3 bg-green-600 px-5 py-3 rounded-lg font-medium hover:bg-green-700 transition-colors"
                data-testid="link-phone-2"
              >
                <Phone className="w-4 h-4" />
                Call: {phone2}
              </a>
            )}
            <a
              href={`mailto:${email}`}
              className="flex items-center gap-3 bg-primary px-5 py-3 rounded-lg font-medium hover:bg-primary/90 transition-colors"
              data-testid="link-email"
            >
              <Mail className="w-4 h-4" />
              Email Us on Gmail
            </a>
            {tiktok && (
              <a
                href={`https://tiktok.com/${tiktok}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-gray-300 hover:text-white transition-colors text-sm"
                data-testid="link-tiktok"
              >
                TikTok: {tiktok}
              </a>
            )}
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Quick Links</h3>
          <div className="flex flex-col gap-2">
            <Link href="/" className="text-gray-300 hover:text-white transition-colors text-sm">
              &larr; Back to Store
            </Link>
            <span className="text-gray-300 text-sm">
              📍 {location}
            </span>
          </div>
        </div>

        {/* Delivery */}
        <div>
          <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">We Deliver To</h3>
          <p className="text-gray-300 text-sm leading-relaxed">
            All over Nepal — Kathmandu Valley, Pokhara, Butwal, Hetauda, Chitwan and beyond.
          </p>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-2 text-sm text-gray-400">
          <span>&copy; {new Date().getFullYear()} {siteName} &mdash; {location}. All rights reserved.</span>
          <span>Built with <span className="text-red-400">&hearts;</span> for Nepal</span>
        </div>
      </div>
    </footer>
  );
}
