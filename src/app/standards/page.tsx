'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { BookOpen, Info, Download, RefreshCw, ArrowLeft } from 'lucide-react';
import { toast } from '@/hooks/use-toast';
import Link from 'next/link';

// WHO Standards data
const whoStandards = [
  { metal: 'Arsenic (As)', symbol: 'As', allowed: 0.01, background: 0.001, unit: 'mg/L' },
  { metal: 'Cadmium (Cd)', symbol: 'Cd', allowed: 0.003, background: 0.0005, unit: 'mg/L' },
  { metal: 'Chromium (Cr)', symbol: 'Cr', allowed: 0.05, background: 0.001, unit: 'mg/L' },
  { metal: 'Lead (Pb)', symbol: 'Pb', allowed: 0.01, background: 0.01, unit: 'mg/L' },
  { metal: 'Mercury (Hg)', symbol: 'Hg', allowed: 0.001, background: 0.0001, unit: 'mg/L' },
  { metal: 'Nickel (Ni)', symbol: 'Ni', allowed: 0.07, background: 0.002, unit: 'mg/L' },
  { metal: 'Copper (Cu)', symbol: 'Cu', allowed: 2.0, background: 0.001, unit: 'mg/L' },
  { metal: 'Zinc (Zn)', symbol: 'Zn', allowed: 3.0, background: 0.01, unit: 'mg/L' }
];

// Pollution Index Categories
const pollutionIndices = [
  {
    name: 'Heavy Metal Pollution Index (HPI)',
    description: 'Comprehensive index for overall heavy metal contamination',
    categories: [
      { range: '< 100', level: 'Clean', color: 'bg-green-500', textColor: 'text-green-700' },
      { range: '100-200', level: 'Moderate', color: 'bg-yellow-500', textColor: 'text-yellow-700' },
      { range: '> 200', level: 'High', color: 'bg-red-500', textColor: 'text-red-700' }
    ]
  },
  {
    name: 'Heavy Metal Evaluation Index (HEI)',
    description: 'Evaluation index for heavy metal toxicity assessment',
    categories: [
      { range: '< 10', level: 'Clean', color: 'bg-green-500', textColor: 'text-green-700' },
      { range: '10-20', level: 'Moderate', color: 'bg-yellow-500', textColor: 'text-yellow-700' },
      { range: '> 20', level: 'High', color: 'bg-red-500', textColor: 'text-red-700' }
    ]
  },
  {
    name: 'Contamination Degree (CD)',
    description: 'Degree of contamination from multiple heavy metals',
    categories: [
      { range: '< 1', level: 'Low', color: 'bg-green-500', textColor: 'text-green-700' },
      { range: '1-3', level: 'Medium', color: 'bg-yellow-500', textColor: 'text-yellow-700' },
      { range: '> 3', level: 'High', color: 'bg-red-500', textColor: 'text-red-700' }
    ]
  },
  {
    name: 'Nemerow Pollution Index (NPI)',
    description: 'Comprehensive pollution index considering maximum and average pollution',
    categories: [
      { range: '< 0.7', level: 'Clean', color: 'bg-green-500', textColor: 'text-green-700' },
      { range: '0.7-1.0', level: 'Slight', color: 'bg-lime-500', textColor: 'text-lime-700' },
      { range: '1.0-2.0', level: 'Moderate', color: 'bg-yellow-500', textColor: 'text-yellow-700' },
      { range: '> 2.0', level: 'Severe', color: 'bg-red-500', textColor: 'text-red-700' }
    ]
  }
];

export default function StandardsPage() {
  const [selectedTab, setSelectedTab] = useState('who');

  const downloadStandards = () => {
    const csvContent = [
      'Metal,Symbol,Allowed Concentration (mg/L),Background Value (mg/L)',
      ...whoStandards.map(standard => 
        `${standard.metal},${standard.symbol},${standard.allowed},${standard.background}`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'who-standards-heavy-metals.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);

    toast({
      title: "Download Complete",
      description: "WHO standards have been downloaded as CSV file.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-4 py-8">
        <div className="mb-8 text-center">
          <div className="flex justify-between items-center mb-4">
            <Link href="/">
              <Button variant="outline" className="flex items-center gap-2">
                <ArrowLeft className="h-4 w-4" />
                Back to Calculator
              </Button>
            </Link>
            <div></div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight mb-2">
            Water Quality Standards
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            WHO standards for heavy metals in drinking water and pollution index classification categories
          </p>
        </div>

        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="who">WHO Standards</TabsTrigger>
            <TabsTrigger value="indices">Pollution Indices</TabsTrigger>
          </TabsList>

          <TabsContent value="who" className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <BookOpen className="h-5 w-5" />
                      WHO Standards for Heavy Metals
                    </CardTitle>
                    <CardDescription>
                      World Health Organization permissible limits for heavy metals in drinking water
                    </CardDescription>
                  </div>
                  <Button onClick={downloadStandards} variant="outline">
                    <Download className="mr-2 h-4 w-4" />
                    Download CSV
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b bg-muted/50">
                        <th className="text-left p-3 font-semibold">Heavy Metal</th>
                        <th className="text-left p-3 font-semibold">Symbol</th>
                        <th className="text-left p-3 font-semibold">Allowed Concentration (mg/L)</th>
                        <th className="text-left p-3 font-semibold">Background Value (mg/L)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {whoStandards.map((standard, index) => (
                        <tr key={index} className="border-b hover:bg-muted/25 transition-colors">
                          <td className="p-3 font-medium">{standard.metal}</td>
                          <td className="p-3">
                            <Badge variant="secondary">{standard.symbol}</Badge>
                          </td>
                          <td className="p-3">
                            <span className="font-mono text-sm">{standard.allowed}</span>
                          </td>
                          <td className="p-3">
                            <span className="font-mono text-sm text-muted-foreground">{standard.background}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                <Alert className="mt-6">
                  <Info className="h-4 w-4" />
                  <AlertDescription>
                    These standards are based on WHO guidelines for drinking water quality. 
                    Background values represent typical natural concentrations in uncontaminated water sources.
                  </AlertDescription>
                </Alert>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="indices" className="space-y-6">
            <div className="grid gap-6 md:grid-cols-2">
              {pollutionIndices.map((index, indexIndex) => (
                <Card key={indexIndex}>
                  <CardHeader>
                    <CardTitle className="text-lg">{index.name}</CardTitle>
                    <CardDescription>{index.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <h4 className="font-semibold text-sm text-muted-foreground uppercase tracking-wide">
                        Pollution Index Categories
                      </h4>
                      <div className="space-y-3">
                        {index.categories.map((category, catIndex) => (
                          <div key={catIndex} className="flex items-center justify-between p-3 rounded-lg border">
                            <div className="flex items-center gap-3">
                              <div className={`w-4 h-4 rounded-full ${category.color}`}></div>
                              <div>
                                <div className="font-medium">{category.level}</div>
                                <div className="text-sm text-muted-foreground">{category.range}</div>
                              </div>
                            </div>
                            <Badge className={category.textColor} variant="outline">
                              {category.level}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                Pollution indices are calculated using different methodologies to assess water quality. 
                Each index provides unique insights into contamination levels and should be used in conjunction 
                with other water quality parameters for comprehensive assessment.
              </AlertDescription>
            </Alert>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}