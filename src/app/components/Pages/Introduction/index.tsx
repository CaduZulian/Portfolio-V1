'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';

import Profile from '../../../../../public/images/profile.jpg';

import styles from './styles.module.scss';

// context
import { useTranslation } from '@/app/context/TranslateContext';

// components
import { ButtonLink } from '../../ButtonLink';
import { ButtonDropdown, ButtonDropdownProps } from '../../ButtonDropdown';
import { useMemo } from 'react';

export default function Introduction() {
  const { t } = useTranslation();

  const DownloadCVOptions = useMemo(() => {
    const options: ButtonDropdownProps['options'] = [];

    process.env.NEXT_PUBLIC_CV_PT_BR_URL &&
      options.push({
        label: t.introduction.downloadCV_PT_BR,
        href: process.env.NEXT_PUBLIC_CV_PT_BR_URL ?? '',
        target: '_blank',
      });

    process.env.NEXT_PUBLIC_CV_EN_US_URL &&
      options.push({
        label: t.introduction.downloadCV_EN_US,
        href: process.env.NEXT_PUBLIC_CV_EN_US_URL ?? '',
        target: '_blank',
      });

    return options;
  }, [t.introduction.downloadCV_PT_BR, t.introduction.downloadCV_EN_US]);

  return (
    <section className={styles.container} id='introduction'>
      <motion.section
        className={styles.userData}
        initial={{ opacity: 0, x: -100 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
        variants={{
          hidden: { opacity: 1 },
        }}
      >
        <div className={styles.dataGroup}>
          <h2>
            {t.introduction.title1} <br /> {t.introduction.title2}
          </h2>

          <span>{t.introduction.subtitle}</span>
        </div>

        <div className={styles.buttonsGroup}>
          <ButtonDropdown
            color='green'
            options={DownloadCVOptions}
            initial={{ opacity: 0, x: -100 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            viewport={{ once: true }}
          >
            {t.introduction.downloadCV}
          </ButtonDropdown>

          <ButtonLink
            color='white'
            href='#about'
            initial={{ opacity: 0, x: -100 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            viewport={{ once: true }}
            variants={{
              hidden: { opacity: 1 },
            }}
          >
            {t.introduction.learnMore}
          </ButtonLink>
        </div>
      </motion.section>

      <motion.div
        className={styles.userImage}
        initial={{ opacity: 0, x: 100 }}
        whileInView={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
        variants={{
          hidden: { opacity: 1 },
        }}
      >
        <Image
          src={Profile}
          width={1000}
          height={1000}
          quality={100}
          alt={t.introduction.userImageAlt}
        />
      </motion.div>
    </section>
  );
}
