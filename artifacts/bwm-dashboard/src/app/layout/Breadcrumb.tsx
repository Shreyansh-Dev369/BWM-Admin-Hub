import { useLocation } from 'wouter';
import { ChevronRight, Home } from 'lucide-react';
import { Link } from 'wouter';

export function Breadcrumb() {
  const [location] = useLocation();
  const paths = location.split('/').filter(Boolean);

  if (paths.length === 0) {
    return (
      <div className="flex items-center text-sm text-muted-foreground">
        <Home className="w-4 h-4 mr-2" />
        <span className="font-medium text-foreground">Dashboard</span>
      </div>
    );
  }

  return (
    <div className="flex items-center text-sm text-muted-foreground">
      <Link href="/" className="hover:text-foreground transition-colors flex items-center">
        <Home className="w-4 h-4" />
      </Link>
      
      {paths.map((path, index) => {
        const href = `/${paths.slice(0, index + 1).join('/')}`;
        const isLast = index === paths.length - 1;
        const formattedPath = path.charAt(0).toUpperCase() + path.slice(1).replace(/-/g, ' ');

        return (
          <div key={path} className="flex items-center">
            <ChevronRight className="w-4 h-4 mx-1 opacity-50" />
            {isLast ? (
              <span className="font-medium text-foreground">{formattedPath}</span>
            ) : (
              <Link href={href} className="hover:text-foreground transition-colors">
                {formattedPath}
              </Link>
            )}
          </div>
        );
      })}
    </div>
  );
}
