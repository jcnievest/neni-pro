import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { campaignAnalytics } from '@/lib/analytics';

export default function CampaignLink({ placement, className = '', children = 'Empieza gratis' }) {
  return <Link to={campaignAnalytics.registrationUrl()} onClick={() => campaignAnalytics.trackCta(placement)}
    className={`campaign-link ${className}`}>
    {children}<ArrowRight size={18} aria-hidden="true" />
  </Link>;
}

export function CatalogExampleLink({ placement, className = '' }) {
  return <Link to={campaignAnalytics.registrationUrl('/ejemplo-catalogo')}
    onClick={() => campaignAnalytics.trackCatalogExample(placement)} className={`catalog-example-link ${className}`}>
    Ver catálogo de ejemplo<ExternalLink size={16} aria-hidden="true" />
  </Link>;
}
