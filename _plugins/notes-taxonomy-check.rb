# frozen_string_literal: true
#
# Notes Taxonomy Check | 笔记分类检查
# ----------------------------------------------------------------------------
# 构建时检查 Notes 下每篇文章的分类是否与 `_data/notes.yml` 一致，
# 只打印警告、不阻止构建。检查项：
#   - categories[1]（领域）或 categories[2]（主题）未登记在 notes.yml；
#   - 缺少 note_order（组内排序会排到最后）；
#   - 不同的分类名生成了相同的 URL 片段（如 "C" 与 "C++" 都变成 c）；
#   - 两篇文章的最终地址相同。
require 'set'

module Jekyll
  class NotesTaxonomyCheck < Generator
    safe true
    priority :lowest

    def generate(site)
      tax = site.data['notes'] || []
      topics = tax.to_h { |t| [t['name'].to_s, (t['topics'] || []).map { |x| x['name'].to_s }] }
      seen_urls = {}
      seen_slugs = {}
      site.posts.docs.each do |doc|
        cats = Array(doc.data['categories']).map(&:to_s)
        next unless cats[0] == 'Notes'
        path = doc.relative_path
        l1, l2 = cats[1], cats[2]
        if l1.nil?
          warn_note(path, '没有领域分类（categories[1]）')
        elsif !topics.key?(l1)
          warn_note(path, "领域「#{l1}」未登记在 _data/notes.yml")
        elsif l2 && !topics[l1].include?(l2)
          warn_note(path, "主题「#{l2}」未登记在 _data/notes.yml 的「#{l1}」下")
        end
        warn_note(path, '缺少 note_order，组内会排在最后') unless doc.data.key?('note_order')

        [[l1], [l1, l2]].each do |chain|
          next if chain.any?(&:nil?)
          key = chain.map { |c| Utils.slugify(c) }.join('/')
          (seen_slugs[key] ||= Set.new) << chain.join(' / ')
        end
        (seen_urls[doc.url] ||= []) << path
      end
      seen_slugs.each do |key, names|
        next if names.size < 2
        Jekyll.logger.warn 'Notes:', "分类 #{names.to_a.join(' 与 ')} 生成了相同的地址片段 /notes/#{key}/"
      end
      seen_urls.each do |url, paths|
        next if paths.size < 2
        Jekyll.logger.warn 'Notes:', "多篇笔记的地址相同 #{url}: #{paths.join(', ')}"
      end
    end

    private

    def warn_note(path, msg)
      Jekyll.logger.warn 'Notes:', "#{path} — #{msg}"
    end
  end
end
