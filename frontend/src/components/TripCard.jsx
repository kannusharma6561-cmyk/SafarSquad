import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Calendar, MapPin, Users } from "lucide-react";

const DESTINATION_COVERS = [
  {
    keywords: ["shimla", "kufri", "chail", "narkanda"],
    url: "https://images.unsplash.com/photo-1597074866923-dc0589150358?auto=format&fit=crop&w=900&q=80",
  },
  {
    keywords: ["manali", "solang", "rohtang", "atal tunnel", "sissu"],
    url: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=900&q=80",
  },
  {
    keywords: ["spiti", "kaza", "kalpa", "tabo", "chandratal"],
    url: "https://images.unsplash.com/photo-1589308078059-be1415eab4c3?auto=format&fit=crop&w=900&q=80",
  },
  {
    keywords: ["leh", "ladakh", "pangong", "nubra", "khardung"],
    url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80",
  },
  {
    keywords: ["kasol", "parvati", "tosh", "pulga", "malana", "kheerganga"],
    url: "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80",
  },
  {
    keywords: [
      "kangra",
      "dharamshala",
      "mcleodganj",
      "bir",
      "billing",
      "palampur",
      "dalhousie",
      "himachal",
    ],
    url: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80",
  },
  {
    keywords: [
      "rishikesh",
      "mussoorie",
      "dehradun",
      "lansdowne",
      "auli",
      "kedarnath",
      "badrinath",
    ],
    url: "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?auto=format&fit=crop&w=900&q=80",
  },
  {
    keywords: ["jaipur", "udaipur", "jodhpur", "jaisalmer", "pushkar", "rajasthan"],
    url: "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=900&q=80",
  },
  {
    keywords: ["munnar", "wayanad", "alleppey", "kochi", "coorg", "ooty", "kodaikanal"],
    url: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=900&q=80",
  },
  {
    keywords: ["goa", "gokarna", "varkala", "beach"],
    url: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=900&q=80",
  },
];

const VIBE_COVERS = {
  Roadtrip:
    "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=900&q=80",
  Trekking:
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=900&q=80",
  Backpacking:
    "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=900&q=80",
  Weekend:
    "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=900&q=80",
  Default:
    "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=900&q=80",
};

function getSmartCoverImage(trip) {
  if (trip?.coverImage && trip.coverImage.trim()) {
    return trip.coverImage.trim();
  }

  // Pehle sirf destination check karega taaki Kangra mein Shimla ki photo na aaye
  const destText = (trip?.destination || "").toLowerCase();
  const destMatch = DESTINATION_COVERS.find((item) =>
    item.keywords.some((kw) => destText.includes(kw))
  );
  if (destMatch) {
    return destMatch.url;
  }

  // Agar destination match na ho toh title check karega
  const titleText = (trip?.title || "").toLowerCase();
  const titleMatch = DESTINATION_COVERS.find((item) =>
    item.keywords.some((kw) => titleText.includes(kw))
  );
  if (titleMatch) {
    return titleMatch.url;
  }

  const vibe = trip?.vibeTag || "Roadtrip";
  return VIBE_COVERS[vibe] || VIBE_COVERS.Default;
}

function formatDateRange(startDate, endDate) {
  if (!startDate) return "Flexible dates";
  const opts = { day: "numeric", month: "short" };
  const start = new Date(startDate).toLocaleDateString("en-IN", opts);
  if (!endDate) return start;
  const end = new Date(endDate).toLocaleDateString("en-IN", opts);
  return `${start} - ${end}`;
}

export default function TripCard({ trip }) {
  const vibe = trip?.vibeTag || "Roadtrip";
  const resolvedCover = getSmartCoverImage(trip);
  const [imgSrc, setImgSrc] = useState(resolvedCover);

  useEffect(() => {
    setImgSrc(resolvedCover);
  }, [resolvedCover]);

  const maxSeats = trip?.maxSquadSize || 5;
  const filledSeats = Array.isArray(trip?.members) ? trip.members.length : 1;
  const openSeats = Math.max(maxSeats - filledSeats, 0);

  return (
    <Link to={`/trips/${trip?._id}`} className="trip-card fade-in">
      <div className="trip-cover">
        <img
          src={imgSrc}
          alt={trip?.destination || trip?.title}
          loading="lazy"
          onError={() => setImgSrc(VIBE_COVERS.Default)}
        />
        <span className="trip-vibe-pill">{vibe}</span>
        <span className="trip-seats-pill">
          <Users size={12} />
          {openSeats > 0 ? `${openSeats} seats left` : "Squad full"}
        </span>
      </div>

      <div className="trip-content">
        <div className="trip-dest">
          <MapPin size={13} />
          {trip?.destination}
        </div>
        <h3 className="trip-title">{trip?.title}</h3>
        <p className="trip-desc">
          {trip?.description ||
            "Looking for easygoing co-travelers to split stays, cabs, and local experiences."}
        </p>

        <div className="trip-footer">
          <span className="trip-date">
            <Calendar size={13} />
            {formatDateRange(trip?.startDate, trip?.endDate)}
          </span>
          <span className="trip-budget">
            ₹{Number(trip?.budgetPerPerson || 0).toLocaleString("en-IN")}
          </span>
        </div>
      </div>
    </Link>
  );
}