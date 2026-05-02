'use client';
import UsersTable from '../../../components/UsersTable';

export default function CustomersPage() {
  return (
    <UsersTable
      role="customers"
      subTabs={[
        { label: 'Providers', href: '/users/providers', icon: '👤' },
        { label: 'Customers', href: '/users/customers', icon: '👥' }
      ]}
    />
  );
}
