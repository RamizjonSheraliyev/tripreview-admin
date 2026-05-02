'use client';
import UsersTable from '../../../components/UsersTable';

export default function ProvidersPage() {
  return (
    <UsersTable
      role="providers"
      subTabs={[
        { label: 'Providers', href: '/users/providers', icon: '👤' },
        { label: 'Customers', href: '/users/customers', icon: '👥' }
      ]}
    />
  );
}
