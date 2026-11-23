import careerData from '../../data/career.json';
import { LanguagesEnum } from './languages';

type ITranslation = {
  title: string;
  activities: string[];
};

type IEntry = {
  startDate: string;
  endDate: string | null;
  translations: {
    [K in LanguagesEnum]: ITranslation;
  };
};

type ICompany = {
  organization: string;
  url: string;
  roles: IEntry[];
};

type IEducation = IEntry & {
  organization: string;
  url: string;
};

type ICareerData = {
  experience: ICompany[];
  education: IEducation[];
};

export type IDescription =
  | {
      name: string;
      organization: string;
      startDate: Date;
      isFinished: false;
      activityDescription: string[];
    }
  | {
      name: string;
      organization: string;
      startDate: Date;
      endDate: Date;
      isFinished: true;
      activityDescription: string[];
    };

type ISubItems = {
  name: string;
  description: IDescription;
};

type IList = {
  name: string;
  url: string;
  description?: IDescription;
  subItems?: ISubItems[];
};

export type ICareer = {
  [K in LanguagesEnum]: {
    optionName: string;
    list: IList[];
  }[];
};

const data: ICareerData = careerData;

const createLocalDate = (value: string): Date => {
  const [year, month, day] = value.split('-').map(Number);
  const date = new Date(year, month - 1, day);

  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    throw new Error(`career.json: data inválida "${value}". Use AAAA-MM-DD.`);
  }

  return date;
};

const createDescription = (
  entry: IEntry,
  organization: string,
  language: LanguagesEnum,
): IDescription => {
  const translation = entry.translations[language];
  if (
    !translation.title.trim() ||
    !translation.activities.length ||
    translation.activities.some((activity) => !activity.trim())
  ) {
    throw new Error(
      `career.json: preencha o título e as atividades (${organization}, ${language}).`,
    );
  }

  const startDate = createLocalDate(entry.startDate);
  const description = {
    name: `${translation.title}${language === LanguagesEnum.PT_BR ? ' na ' : ' at '}`,
    organization,
    startDate,
    activityDescription: translation.activities,
  };

  if (entry.endDate === null) {
    return { ...description, isFinished: false };
  }

  const endDate = createLocalDate(entry.endDate);
  if (endDate < startDate) {
    throw new Error(`career.json: término anterior ao início (${organization}).`);
  }

  return { ...description, isFinished: true, endDate };
};

const createCareer = (language: LanguagesEnum): ICareer[LanguagesEnum] => {
  if (!data.experience.length || !data.education.length) {
    throw new Error(
      'career.json: experiência e formação precisam de pelo menos um item.',
    );
  }

  return [
    {
      optionName: language === LanguagesEnum.PT_BR ? 'Experiência' : 'Experience',
      list: data.experience.map((company) => {
        if (!company.organization.trim() || !company.roles.length) {
          throw new Error('career.json: preencha a empresa e pelo menos um cargo.');
        }

        return {
          name: company.organization,
          url: company.url,
          subItems: company.roles.map((role) => ({
            name: role.translations[language].title,
            description: createDescription(role, company.organization, language),
          })),
        };
      }),
    },
    {
      optionName: language === LanguagesEnum.PT_BR ? 'Formação' : 'Education',
      list: data.education.map((entry) => ({
        name: entry.translations[language].title,
        url: entry.url,
        description: createDescription(entry, entry.organization, language),
      })),
    },
  ];
};

export const careerWithTranslations: ICareer = {
  [LanguagesEnum.PT_BR]: createCareer(LanguagesEnum.PT_BR),
  [LanguagesEnum.EN_US]: createCareer(LanguagesEnum.EN_US),
};
