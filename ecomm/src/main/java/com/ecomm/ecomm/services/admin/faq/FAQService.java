package com.ecomm.ecomm.services.admin.faq;

import com.ecomm.ecomm.dto.FAQDto;

public interface FAQService {

    FAQDto postFAQ(Long productId, FAQDto faqDto);
}
