import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { calculateAllIndices } from '@/lib/hmpi-calculations';

// Sample locations around the world
const sampleLocations = [
  { name: "New York City", lat: 40.7128, lng: -74.0060 },
  { name: "Los Angeles", lat: 34.0522, lng: -118.2437 },
  { name: "Chicago", lat: 41.8781, lng: -87.6298 },
  { name: "Houston", lat: 29.7604, lng: -95.3698 },
  { name: "Phoenix", lat: 33.4484, lng: -112.0740 },
  { name: "Philadelphia", lat: 39.9526, lng: -75.1652 },
  { name: "San Antonio", lat: 29.4241, lng: -98.4936 },
  { name: "San Diego", lat: 32.7157, lng: -117.1611 },
  { name: "Dallas", lat: 32.7767, lng: -96.7970 },
  { name: "San Jose", lat: 37.3382, lng: -121.8863 },
];

function generateRandomConcentration(base: number, variance: number): number {
  return Math.max(0, base + (Math.random() - 0.5) * variance);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const count = Math.min(body.count || 10, 50); // Limit to 50 samples

    const results = [];

    for (let i = 0; i < count; i++) {
      const location = sampleLocations[Math.floor(Math.random() * sampleLocations.length)];
      
      // Add some random offset to make locations unique
      const latOffset = (Math.random() - 0.5) * 0.1;
      const lngOffset = (Math.random() - 0.5) * 0.1;

      const concentrations = {
        As: generateRandomConcentration(0.005, 0.01),
        Cd: generateRandomConcentration(0.002, 0.004),
        Cr: generateRandomConcentration(0.03, 0.04),
        Pb: generateRandomConcentration(0.008, 0.01),
        Hg: generateRandomConcentration(0.0005, 0.001),
        Ni: generateRandomConcentration(0.04, 0.06),
        Cu: generateRandomConcentration(0.8, 1.5),
        Zn: generateRandomConcentration(1.5, 2.5)
      };

      const indices = calculateAllIndices(concentrations);

      const sample = await db.groundwaterSample.create({
        data: {
          sampleId: `SAMPLE_${String(i + 1).padStart(3, '0')}`,
          location: `${location.name} Area ${i + 1}`,
          latitude: location.lat + latOffset,
          longitude: location.lng + lngOffset,
          arsenic: concentrations.As,
          cadmium: concentrations.Cd,
          chromium: concentrations.Cr,
          lead: concentrations.Pb,
          mercury: concentrations.Hg,
          nickel: concentrations.Ni,
          copper: concentrations.Cu,
          zinc: concentrations.Zn,
          hpi: indices.hpi,
          hei: indices.hei,
          cd: indices.cd,
          npi: indices.npi,
          hpiCategory: indices.hpiCategory,
          heiCategory: indices.heiCategory,
          cdCategory: indices.cdCategory,
          npiCategory: indices.npiCategory
        }
      });

      await db.analysisResult.create({
        data: {
          sampleId: sample.id,
          hpi: indices.hpi,
          hei: indices.hei,
          cd: indices.cd,
          npi: indices.npi,
          hpiCategory: indices.hpiCategory,
          heiCategory: indices.heiCategory,
          cdCategory: indices.cdCategory,
          npiCategory: indices.npiCategory,
          overallQuality: indices.overallQuality
        }
      });

      results.push({
        id: sample.id,
        sampleId: sample.sampleId,
        location: sample.location,
        indices
      });
    }

    return NextResponse.json({
      success: true,
      message: `Successfully generated ${count} sample records`,
      results
    });

  } catch (error) {
    console.error('Sample generation error:', error);
    return NextResponse.json({ 
      error: 'Internal server error during sample generation' 
    }, { status: 500 });
  }
}