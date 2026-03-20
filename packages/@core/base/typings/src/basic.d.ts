interface BasicOption {
  label: string;
  value: string;
}

type SelectOption = BasicOption;

type TabOption = BasicOption;

interface BasicUserInfo {
  /**
   * 头像
   */
  avatar: string;
  /**
   * 用户昵称
   */
  nickname: string;
  /**
   * 用户角色
   */
  roles?: string[];
  /**
   * 用户id
   */
  userId: string;
  /**
   * 用户名
   */
  username: string;
}

interface CompanyInfo {
  /**
   * 公司编码
   */
  companyCode: string;
  /**
   * 公司名称
   */
  companyName: string;
  /**
   * 公司ID
   */
  id: number;
}

type ClassType = Array<object | string> | object | string;

export type {
  BasicOption,
  BasicUserInfo,
  ClassType,
  CompanyInfo,
  SelectOption,
  TabOption,
};
