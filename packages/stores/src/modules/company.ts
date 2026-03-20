import { ref } from 'vue';

import { acceptHMRUpdate, defineStore } from 'pinia';

interface BasicCompanyInfo {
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

/**
 * @zh_CN 公司信息状态管理
 */
export const useCompanyStore = defineStore('core-company', () => {
  const companyInfo = ref<BasicCompanyInfo | null>(null);

  const setCompanyInfo = (info: BasicCompanyInfo | null) => {
    companyInfo.value = info;
  };

  const $reset = () => {
    companyInfo.value = null;
  };

  return {
    companyInfo,
    setCompanyInfo,
    $reset,
  };
});

// 解决热更新问题
const hot = import.meta.hot;
if (hot) {
  hot.accept(acceptHMRUpdate(useCompanyStore, hot));
}
