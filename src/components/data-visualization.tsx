'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line } from 'recharts';
import { BarChart3, PieChart as PieChartIcon, TrendingUp, RefreshCw, Download } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface Sample {
  id: string;
  sampleId: string;
  location: string;
  latitude: number;
  longitude: number;
  arsenic: number;
  cadmium: number;
  chromium: number;
  lead: number;
  mercury: number;
  nickel: number;
  copper: number;
  zinc: number;
  hpi: number | null;
  hei: number | null;
  cd: number | null;
  npi: number | null;
  hpiCategory: string | null;
  heiCategory: string | null;
  cdCategory: string | null;
  npiCategory: string | null;
  createdAt: string;
}

interface DataVisualizationProps {
  refreshKey: number;
}

const COLORS = {
  green: '#22c55e',
  yellow: '#eab308',
  red: '#ef4444',
  blue: '#3b82f6',
  orange: '#f97316',
  purple: '#a855f7',
  pink: '#ec4899',
  cyan: '#06b6d4'
};

export function DataVisualization({ refreshKey }: DataVisualizationProps) {
  const [samples, setSamples] = useState<Sample[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedChart, setSelectedChart] = useState<string>('concentrations');

  const fetchSamples = async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/results?limit=200');
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to fetch samples');
      }

      setSamples(result.data);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch samples';
      setError(errorMessage);
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSamples();
  }, [refreshKey]);

  // Prepare data for metal concentrations bar chart
  const getConcentrationData = () => {
    if (samples.length === 0) return [];

    const metals = ['As', 'Cd', 'Cr', 'Pb', 'Hg', 'Ni', 'Cu', 'Zn'];
    const metalNames = {
      'As': 'Arsenic',
      'Cd': 'Cadmium',
      'Cr': 'Chromium',
      'Pb': 'Lead',
      'Hg': 'Mercury',
      'Ni': 'Nickel',
      'Cu': 'Copper',
      'Zn': 'Zinc'
    };

    return metals.map(metal => {
      const values = samples.map(sample => {
        switch (metal) {
          case 'As': return sample.arsenic;
          case 'Cd': return sample.cadmium;
          case 'Cr': return sample.chromium;
          case 'Pb': return sample.lead;
          case 'Hg': return sample.mercury;
          case 'Ni': return sample.nickel;
          case 'Cu': return sample.copper;
          case 'Zn': return sample.zinc;
          default: return 0;
        }
      });

      const avg = values.reduce((sum, val) => sum + val, 0) / values.length;
      const max = Math.max(...values);
      const min = Math.min(...values);

      return {
        name: metalNames[metal as keyof typeof metalNames],
        average: parseFloat(avg.toFixed(4)),
        maximum: parseFloat(max.toFixed(4)),
        minimum: parseFloat(min.toFixed(4))
      };
    });
  };

  // Prepare data for pollution indices comparison
  const getIndicesData = () => {
    if (samples.length === 0) return [];

    return samples.slice(0, 20).map(sample => ({
      name: sample.sampleId,
      HPI: sample.hpi || 0,
      HEI: sample.hei || 0,
      CD: sample.cd || 0,
      NPI: sample.npi || 0
    }));
  };

  // Prepare data for quality distribution pie charts
  const getQualityDistribution = (index: string) => {
    if (samples.length === 0) return [];

    const distribution: Record<string, number> = {};
    
    samples.forEach(sample => {
      let category = '';
      switch (index) {
        case 'hpi':
          category = sample.hpiCategory || 'Unknown';
          break;
        case 'hei':
          category = sample.heiCategory || 'Unknown';
          break;
        case 'cd':
          category = sample.cdCategory || 'Unknown';
          break;
        case 'npi':
          category = sample.npiCategory || 'Unknown';
          break;
      }
      distribution[category] = (distribution[category] || 0) + 1;
    });

    return Object.entries(distribution).map(([name, value]) => ({
      name,
      value,
      color: name.includes('Clean') || name.includes('Low') ? COLORS.green :
             name.includes('Moderate') || name.includes('Medium') || name.includes('Slight') ? COLORS.yellow :
             name.includes('High') || name.includes('Severe') ? COLORS.red : COLORS.blue
    }));
  };

  // Prepare data for temporal trends
  const getTemporalData = () => {
    if (samples.length === 0) return [];

    const sortedSamples = [...samples].sort((a, b) => 
      new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );

    return sortedSamples.map((sample, index) => ({
      index: index + 1,
      HPI: sample.hpi || 0,
      HEI: sample.hei || 0,
      CD: sample.cd || 0,
      NPI: sample.npi || 0,
      date: new Date(sample.createdAt).toLocaleDateString()
    }));
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <Skeleton className="h-6 w-32" />
          </CardHeader>
          <CardContent>
            <Skeleton className="h-80 w-full" />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <BarChart3 className="h-4 w-4" />
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  if (samples.length === 0) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center justify-center py-12">
          <BarChart3 className="h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-medium mb-2">No data to visualize</h3>
          <p className="text-muted-foreground text-center">
            Upload sample data to see charts and analytics.
          </p>
        </CardContent>
      </Card>
    );
  }

  const concentrationData = getConcentrationData();
  const indicesData = getIndicesData();
  const hpiDistribution = getQualityDistribution('hpi');
  const heiDistribution = getQualityDistribution('hei');
  const cdDistribution = getQualityDistribution('cd');
  const npiDistribution = getQualityDistribution('npi');
  const temporalData = getTemporalData();

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Data Visualization</h2>
          <p className="text-muted-foreground">Charts and analytics for groundwater pollution data</p>
        </div>
        <Button variant="outline" size="sm" onClick={fetchSamples}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      <Tabs value={selectedChart} onValueChange={setSelectedChart} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="concentrations">Concentrations</TabsTrigger>
          <TabsTrigger value="indices">Indices</TabsTrigger>
          <TabsTrigger value="distribution">Distribution</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="concentrations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Metal Concentrations</CardTitle>
              <CardDescription>
                Average, maximum, and minimum concentrations of heavy metals (mg/L)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={concentrationData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="average" fill={COLORS.blue} name="Average" />
                  <Bar dataKey="maximum" fill={COLORS.red} name="Maximum" />
                  <Bar dataKey="minimum" fill={COLORS.green} name="Minimum" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="indices" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Pollution Indices Comparison</CardTitle>
              <CardDescription>
                Comparison of different pollution indices across samples
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={indicesData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="HPI" fill={COLORS.purple} />
                  <Bar dataKey="HEI" fill={COLORS.orange} />
                  <Bar dataKey="CD" fill={COLORS.cyan} />
                  <Bar dataKey="NPI" fill={COLORS.pink} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="distribution" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>HPI Distribution</CardTitle>
                <CardDescription>Heavy Metal Pollution Index categories</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={hpiDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }: any) => `${name} ${((percent as number) * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {hpiDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>HEI Distribution</CardTitle>
                <CardDescription>Heavy Metal Evaluation Index categories</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={heiDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }: any) => `${name} ${((percent as number) * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {heiDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>CD Distribution</CardTitle>
                <CardDescription>Contamination Degree categories</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={cdDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }: any) => `${name} ${((percent as number) * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {cdDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>NPI Distribution</CardTitle>
                <CardDescription>Nemerow Pollution Index categories</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={npiDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }: any) => `${name} ${((percent as number) * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {npiDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Temporal Trends</CardTitle>
              <CardDescription>
                Pollution indices trends over time (chronological order)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={temporalData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="index" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="HPI" stroke={COLORS.purple} strokeWidth={2} />
                  <Line type="monotone" dataKey="HEI" stroke={COLORS.orange} strokeWidth={2} />
                  <Line type="monotone" dataKey="CD" stroke={COLORS.cyan} strokeWidth={2} />
                  <Line type="monotone" dataKey="NPI" stroke={COLORS.pink} strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}