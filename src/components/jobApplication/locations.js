/**
 * Static SAMPLE location data for the public Candidate Registration Form preview.
 *
 * IMPORTANT: This is NOT a complete or live location database.
 * - States / Union Territories: complete list (28 states + 8 UTs).
 * - Cities: a limited sample of major cities per state / UT.
 * - Localities: a limited sample for a few cities only. Every city also offers "Other".
 *
 * It is intentionally frontend-only and must be replaced by backend / CRM
 * data during integration.
 */

export const STATES = [
  // States
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  // Union Territories
  "Andaman and Nicobar Islands",
  "Chandigarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Jammu and Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
];

export const CITIES_BY_STATE = {
  "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Tirupati", "Nellore"],
  "Arunachal Pradesh": ["Itanagar", "Naharlagun", "Pasighat"],
  Assam: ["Guwahati", "Silchar", "Dibrugarh", "Jorhat"],
  Bihar: ["Patna", "Gaya", "Bhagalpur", "Muzaffarpur"],
  Chhattisgarh: ["Raipur", "Bhilai", "Bilaspur", "Korba"],
  Goa: ["Panaji", "Margao", "Vasco da Gama"],
  Gujarat: ["Ahmedabad", "Surat", "Vadodara", "Rajkot", "Gandhinagar"],
  Haryana: ["Gurugram", "Faridabad", "Panipat", "Ambala", "Hisar"],
  "Himachal Pradesh": ["Shimla", "Dharamshala", "Solan", "Mandi"],
  Jharkhand: ["Ranchi", "Jamshedpur", "Dhanbad", "Bokaro"],
  Karnataka: ["Bengaluru", "Mysuru", "Mangaluru", "Hubballi"],
  Kerala: ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur"],
  "Madhya Pradesh": ["Indore", "Bhopal", "Gwalior", "Jabalpur", "Ujjain"],
  Maharashtra: ["Mumbai", "Pune", "Nagpur", "Nashik", "Thane"],
  Manipur: ["Imphal", "Thoubal"],
  Meghalaya: ["Shillong", "Tura"],
  Mizoram: ["Aizawl", "Lunglei"],
  Nagaland: ["Kohima", "Dimapur"],
  Odisha: ["Bhubaneswar", "Cuttack", "Rourkela", "Berhampur"],
  Punjab: ["Ludhiana", "Amritsar", "Jalandhar", "Patiala", "Mohali"],
  Rajasthan: ["Jaipur", "Jodhpur", "Udaipur", "Kota"],
  Sikkim: ["Gangtok", "Namchi"],
  "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli"],
  Telangana: ["Hyderabad", "Warangal", "Nizamabad", "Karimnagar"],
  Tripura: ["Agartala", "Dharmanagar"],
  "Uttar Pradesh": ["Lucknow", "Noida", "Kanpur", "Varanasi", "Agra", "Ghaziabad"],
  Uttarakhand: ["Dehradun", "Haridwar", "Haldwani", "Roorkee"],
  "West Bengal": ["Kolkata", "Howrah", "Durgapur", "Siliguri"],
  "Andaman and Nicobar Islands": ["Port Blair"],
  Chandigarh: ["Chandigarh"],
  "Dadra and Nagar Haveli and Daman and Diu": ["Daman", "Silvassa", "Diu"],
  Delhi: ["Delhi", "New Delhi"],
  "Jammu and Kashmir": ["Srinagar", "Jammu", "Anantnag", "Baramulla"],
  Ladakh: ["Leh", "Kargil"],
  Lakshadweep: ["Kavaratti"],
  Puducherry: ["Puducherry", "Karaikal"],
};

// Sample localities keyed by "State|City"
export const LOCALITIES_BY_CITY = {
  "Madhya Pradesh|Indore": [
    "Vijay Nagar",
    "Palasia",
    "Rau",
    "Bhawarkua",
    "Sudama Nagar",
    "Rajendra Nagar",
    "Khajrana",
    "Scheme No. 54",
    "Scheme No. 78",
    "Mhow",
    "Navlakha",
    "Saket Nagar",
  ],
  "Madhya Pradesh|Bhopal": [
    "Arera Colony",
    "MP Nagar",
    "Kolar Road",
    "Hoshangabad Road",
    "Shahpura",
    "Bairagarh",
    "Piplani",
  ],
  "Maharashtra|Mumbai": ["Andheri", "Bandra", "Borivali", "Dadar", "Powai", "Goregaon", "Malad"],
  "Maharashtra|Pune": ["Hinjewadi", "Kothrud", "Wakad", "Baner", "Hadapsar", "Viman Nagar"],
  "Delhi|Delhi": ["Dwarka", "Rohini", "Saket", "Karol Bagh", "Janakpuri", "Pitampura"],
  "Delhi|New Delhi": ["Connaught Place", "Chanakyapuri", "Lajpat Nagar", "Vasant Kunj"],
  "Karnataka|Bengaluru": [
    "Whitefield",
    "Koramangala",
    "Indiranagar",
    "HSR Layout",
    "Electronic City",
    "Marathahalli",
    "Jayanagar",
  ],
  "Telangana|Hyderabad": [
    "Hitech City",
    "Gachibowli",
    "Madhapur",
    "Kukatpally",
    "Secunderabad",
    "Banjara Hills",
  ],
  "Rajasthan|Jaipur": ["Malviya Nagar", "Vaishali Nagar", "C-Scheme", "Mansarovar", "Jagatpura"],
  "Gujarat|Ahmedabad": ["Satellite", "Navrangpura", "Maninagar", "Bopal", "Vastrapur"],
  "Uttar Pradesh|Lucknow": ["Gomti Nagar", "Hazratganj", "Aliganj", "Indira Nagar", "Alambagh"],
  "Uttar Pradesh|Noida": ["Sector 18", "Sector 62", "Sector 137", "Sector 15"],
  "Tamil Nadu|Chennai": ["T. Nagar", "Adyar", "Velachery", "Anna Nagar", "Tambaram"],
  "West Bengal|Kolkata": ["Salt Lake", "Park Street", "New Town", "Behala", "Dum Dum"],
  "Haryana|Gurugram": ["Sohna Road", "Golf Course Road", "Sector 14", "Udyog Vihar"],
};

export const getCities = (state) => (state ? CITIES_BY_STATE[state] || [] : []);

export const getLocalities = (state, city) =>
  state && city ? LOCALITIES_BY_CITY[`${state}|${city}`] || [] : [];
