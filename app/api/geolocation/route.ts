import { NextResponse, NextRequest } from "next/server";
import axios from "axios";

// Server-side GraphQL client for API routes
const serverClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_GRAPHQL_API_URL,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

const GET_GEO_LOCATION_QUERY = `
  query GetLocation($ip: String!) {
    getLocation(ip: $ip) {
      ip
      country
    }
  }
`;

export async function GET(req: NextRequest) {
  try {
    const ip = (req.headers.get("x-forwarded-for") ?? "127.0.0.1").split(",")[0];
    console.log("Fetching location for IP:", ip);
    
    // Try GraphQL API first
    try {
      const response = await serverClient.post("", {
        query: GET_GEO_LOCATION_QUERY,
        variables: {
          ip: ip,
        },
      });

      const locationData = response.data?.data?.getLocation;
      if (locationData) {
        console.log("Location data from GraphQL:", locationData);
        return NextResponse.json(locationData);
      }
    } catch (graphqlError) {
      console.warn("GraphQL API failed, trying fallback:", graphqlError);
    }
    
    // Fallback to public IP geolocation service
    console.log("Using fallback geolocation service...");
    const fallbackResponse = await fetch(`https://ipapi.co/${ip}/json/`);
    const fallbackData = await fallbackResponse.json();
    
    const locationData = {
      ip: fallbackData.ip,
      country: fallbackData.country_name
    };
    
    console.log("Location data from fallback:", locationData);
    return NextResponse.json(locationData);
    
  } catch (error) {
    console.error("Error fetching geolocation:", error);
    // Return a default location to prevent the app from breaking
    // Default to null country which will be treated as India (INR)
    return NextResponse.json({
      ip: "127.0.0.1",
      country: null
    });
  }
}
