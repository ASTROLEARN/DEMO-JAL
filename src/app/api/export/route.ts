import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';
import jsPDF from 'jspdf';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { format, sampleIds } = body;

    if (!format || !['csv', 'pdf'].includes(format)) {
      return NextResponse.json({ 
        error: 'Invalid format. Must be csv or pdf' 
      }, { status: 400 });
    }

    // Get samples to export
    const whereClause = sampleIds && sampleIds.length > 0 
      ? { id: { in: sampleIds } }
      : {};

    const samples = await db.groundwaterSample.findMany({
      where: whereClause,
      orderBy: {
        createdAt: 'desc'
      }
    });

    if (samples.length === 0) {
      return NextResponse.json({ 
        error: 'No samples found to export' 
      }, { status: 404 });
    }

    if (format === 'csv') {
      // Generate CSV
      const headers = [
        'SampleID', 'Location', 'Latitude', 'Longitude',
        'As (mg/L)', 'Cd (mg/L)', 'Cr (mg/L)', 'Pb (mg/L)', 
        'Hg (mg/L)', 'Ni (mg/L)', 'Cu (mg/L)', 'Zn (mg/L)',
        'HPI', 'HPI Category', 'HEI', 'HEI Category', 
        'CD', 'CD Category', 'NPI', 'NPI Category', 'Created At'
      ];

      const csvRows = [
        headers.join(','),
        ...samples.map(sample => [
          sample.sampleId,
          `"${sample.location}"`,
          sample.latitude,
          sample.longitude,
          sample.arsenic,
          sample.cadmium,
          sample.chromium,
          sample.lead,
          sample.mercury,
          sample.nickel,
          sample.copper,
          sample.zinc,
          sample.hpi || 0,
          sample.hpiCategory || '',
          sample.hei || 0,
          sample.heiCategory || '',
          sample.cd || 0,
          sample.cdCategory || '',
          sample.npi || 0,
          sample.npiCategory || '',
          sample.createdAt.toISOString()
        ].join(','))
      ];

      const csvContent = csvRows.join('\n');

      return new NextResponse(csvContent, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="hmpi_results_${new Date().toISOString().split('T')[0]}.csv"`
        }
      });

    } else if (format === 'pdf') {
      // Generate PDF
      const doc = new jsPDF();
      
      // Add title
      doc.setFontSize(18);
      doc.text('Heavy Metal Pollution Index Results', 20, 20);
      
      // Add generation date
      doc.setFontSize(10);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 20, 30);
      doc.text(`Total Samples: ${samples.length}`, 20, 35);
      
      let yPosition = 50;
      
      samples.forEach((sample, index) => {
        if (yPosition > 250) {
          doc.addPage();
          yPosition = 20;
        }
        
        doc.setFontSize(12);
        doc.text(`${index + 1}. ${sample.sampleId} - ${sample.location}`, 20, yPosition);
        
        doc.setFontSize(9);
        doc.text(`Coords: ${sample.latitude.toFixed(4)}, ${sample.longitude.toFixed(4)}`, 25, yPosition + 5);
        doc.text(`HPI: ${sample.hpi?.toFixed(2) || 'N/A'} (${sample.hpiCategory || 'N/A'})`, 25, yPosition + 10);
        doc.text(`HEI: ${sample.hei?.toFixed(2) || 'N/A'} (${sample.heiCategory || 'N/A'})`, 25, yPosition + 15);
        doc.text(`CD: ${sample.cd?.toFixed(2) || 'N/A'} (${sample.cdCategory || 'N/A'})`, 25, yPosition + 20);
        doc.text(`NPI: ${sample.npi?.toFixed(2) || 'N/A'} (${sample.npiCategory || 'N/A'})`, 25, yPosition + 25);
        
        yPosition += 35;
      });
      
      const pdfBuffer = Buffer.from(doc.output('arraybuffer'));
      
      return new NextResponse(pdfBuffer, {
        headers: {
          'Content-Type': 'application/pdf',
          'Content-Disposition': `attachment; filename="hmpi_results_${new Date().toISOString().split('T')[0]}.pdf"`
        }
      });
    }

  } catch (error) {
    console.error('Export error:', error);
    return NextResponse.json({ 
      error: 'Internal server error during export' 
    }, { status: 500 });
  }
}