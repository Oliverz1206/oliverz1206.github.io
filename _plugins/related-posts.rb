# frozen_string_literal: true

require "set"

module Jekyll
  module RelatedPostFilters
    def rank_related_posts(posts, page, limit)
      current = page.to_liquid
      tags = Set.new(Array(current["tags"]))
      categories = Set.new(Array(current["categories"]))

      ranked = Array(posts).each_with_index.filter_map do |post, index|
        candidate = post.to_liquid
        next if candidate["url"] == current["url"]

        matching_tags = Array(candidate["tags"]).count { |tag| tags.include?(tag) }
        matching_subcategories = Array(candidate["categories"]).drop(1).count { |name| categories.include?(name) }
        # Count half points as integers: two per tag and one per subcategory.
        score = 2 * matching_tags + matching_subcategories
        [score, index, post] if score.positive?
      end

      # Jekyll supplies the candidates newest first. Preserve that order for ties.
      ranked.sort_by { |score, index, _| [-score, index] }.first(limit).map(&:last)
    end
  end
end

Liquid::Template.register_filter(Jekyll::RelatedPostFilters)
