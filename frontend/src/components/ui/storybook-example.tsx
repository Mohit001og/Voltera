import { Button } from './button';
import { Input } from './input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './card';
import { Badge } from './badge';
import { EmptyState } from './empty-state';
import { Toast } from './toast';
import { Heading, Typography } from './typography';

export function DesignSystemPreview() {
  return (
    <div className="space-y-6 p-8">
      <section className="space-y-3">
        <Heading level={1}>Voltera UI System</Heading>
        <Typography>Premium primitives for product surfaces, crafted for high-trust, fast-moving startup experiences.</Typography>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Actions</CardTitle>
            <CardDescription>Buttons, inputs, and status chips.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-wrap gap-3">
              <Button>Primary action</Button>
              <Button variant="secondary">Secondary</Button>
              <Button variant="ghost">Ghost</Button>
            </div>
            <Input placeholder="Search stations" />
            <div className="flex gap-2">
              <Badge>Live</Badge>
              <Badge variant="success">Available</Badge>
              <Badge variant="warning">Pending</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Content</CardTitle>
            <CardDescription>Empty states, toasts, and layout rhythm.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <EmptyState title="No reports yet" description="Crowdsourced station insights will appear here once drivers start sharing updates." />
            <Toast title="Sync complete" description="Your station list is now current." variant="success" />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
