import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLoad } from '../../hooks/useLoad';
import { matches } from '../../lib/format';
import { Avatar, Column, LoadFailed, NoMatches, PageHeader, RowTitle, SearchField, Table } from '../../components/ui';

interface Organisation {
  id: number;
  name: string;
  address: string;
  totalStudents: number;
}

/** The public list of colleges or of companies. */
export const Directory: React.FC<{ kind: 'colleges' | 'companies'; load: () => Promise<Organisation[]> }> = ({ kind, load }) => {
  const { t } = useTranslation();
  const { data: items, loading, failed, refreshing, reload } = useLoad(async () => (await load()) ?? [], [] as Organisation[]);
  const [query, setQuery] = useState('');
  const shown = items.filter((item) => matches(query, item.name, item.address));

  const line = kind === 'colleges' ? 'college' : 'company';
  const columns: Column<Organisation>[] = [
    { header: t(`directory.${kind}.name`), role: 'lead', className: 'md:w-[45%]', cell: (item) => <RowTitle mark={<Avatar place name={item.name} line={line} />} title={item.name} /> },
    { header: t('directory.address'), cell: (item) => <bdi>{item.address || t('common.notGiven')}</bdi> },
    { header: t(`directory.${kind}.people`), cell: (item) => item.totalStudents ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title={t(`nav.${kind}`)}
        lead={loading || failed ? undefined : t(`directory.${kind}.lead`, { count: items.length })}
      />
      {failed ? (
        <LoadFailed onRetry={reload} busy={refreshing} />
      ) : (
        <div className="panel">
          <div className="panel__bar">
            <SearchField value={query} onChange={setQuery} placeholder={t(`directory.${kind}.search`)} />
          </div>
          {!loading && items.length > 0 && shown.length === 0 ? (
            <NoMatches onClear={() => setQuery('')} />
          ) : (
            <Table
              label={t(`nav.${kind}`)}
              columns={columns}
              data={shown}
              keyExtractor={(item) => item.id}
              isLoading={loading}
              empty={{ title: t(`directory.${kind}.empty`) }}
            />
          )}
        </div>
      )}
    </div>
  );
};
